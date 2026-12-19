use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::process::Command;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SignToolInfo {
    pub found: bool,
    pub path: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SignRequest {
    pub files: Vec<String>,

    pub certificate: Option<String>,
    pub password: Option<String>,

    pub certificate_source: String,
    pub certificate_thumbprint: Option<String>,
    pub certificate_store: Option<String>,
    pub certificate_machine_store: bool,

    pub hash_algorithm: String,
    pub timestamp_enabled: bool,
    pub timestamp_url: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SignResult {
    pub file: String,
    pub success: bool,
    pub exit_code: Option<i32>,
    pub message: String,
}

#[tauri::command]
pub fn detect_signtool() -> SignToolInfo {
    if let Some(path) = find_signtool() {
        return SignToolInfo {
            found: true,
            path: Some(path.to_string_lossy().to_string()),
        };
    }

    SignToolInfo {
        found: false,
        path: None,
    }
}

fn find_signtool() -> Option<PathBuf> {
    // 1. Check PATH
    if let Some(path) = find_in_path() {
        return Some(path);
    }

    // 2. Check Windows SDK
    if let Some(path) = find_in_windows_sdk() {
        return Some(path);
    }

    None
}

fn find_in_path() -> Option<PathBuf> {
    let path_variable = std::env::var_os("PATH")?;

    for directory in std::env::split_paths(&path_variable) {
        let candidate = directory.join("signtool.exe");

        if candidate.is_file() {
            return Some(candidate);
        }
    }

    None
}

fn find_in_windows_sdk() -> Option<PathBuf> {
    let program_files_x86 = std::env::var_os("ProgramFiles(x86)")?;

    let sdk_bin = Path::new(&program_files_x86)
        .join("Windows Kits")
        .join("10")
        .join("bin");

    if !sdk_bin.is_dir() {
        return None;
    }

    let mut versions = std::fs::read_dir(sdk_bin)
        .ok()?
        .filter_map(Result::ok)
        .filter(|entry| entry.path().is_dir())
        .collect::<Vec<_>>();

    // Newest SDK first
    versions.sort_by_key(|entry| std::cmp::Reverse(entry.file_name()));

    for version in versions {
        for architecture in ["x64", "x86", "arm64"] {
            let candidate = version.path().join(architecture).join("signtool.exe");

            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }

    None
}

fn signtool_hash_algorithm(algorithm: &str) -> Result<&'static str, String> {
    match algorithm {
        "SHA-256" => Ok("SHA256"),
        "SHA-384" => Ok("SHA384"),
        "SHA-512" => Ok("SHA512"),
        _ => Err(format!("Unsupported hash algorithm: {}", algorithm)),
    }
}

#[tauri::command]
pub fn sign_files(request: SignRequest) -> Result<Vec<SignResult>, String> {
    validate_request(&request)?;

    let signtool = find_signtool().ok_or_else(|| "SignTool was not found.".to_string())?;

    let mut results = Vec::with_capacity(request.files.len());

    for file in &request.files {
        results.push(sign_single_file(&signtool, file, &request));
    }

    Ok(results)
}


fn validate_request(request: &SignRequest) -> Result<(), String> {
    if request.files.is_empty() {
        return Err("No files were selected.".into());
    }

    match request.certificate_source.as_str() {
        "file" => {
            let certificate = request.certificate.as_deref().unwrap_or("");

            if certificate.trim().is_empty() {
                return Err("No certificate was selected.".into());
            }

            if !Path::new(certificate).is_file() {
                return Err(format!(
                    "Certificate file does not exist: {}",
                    certificate
                ));
            }
        }

        "store" => {
            let thumbprint = request
                .certificate_thumbprint
                .as_deref()
                .unwrap_or("");

            let normalized = thumbprint.replace(' ', "");

            if normalized.is_empty() {
                return Err("Certificate thumbprint is required.".into());
            }

            if !normalized.bytes().all(|b| b.is_ascii_hexdigit()) {
                return Err("Invalid certificate thumbprint.".into());
            }

            if normalized.len() != 40 {
                return Err("Certificate thumbprint must be 40 hexadecimal characters.".into());
            }

            let store = request.certificate_store.as_deref().unwrap_or("My");

            if !matches!(store, "My" | "WebHosting") {
                return Err("Unsupported certificate store.".into());
            }
        }

        _ => return Err("Unsupported certificate source.".into()),
    }

    signtool_hash_algorithm(&request.hash_algorithm)?;

    if request.timestamp_enabled {
        let url = request.timestamp_url.as_deref().unwrap_or("");

        if url.trim().is_empty() {
            return Err("Timestamp server URL is required.".into());
        }
    }

    for file in &request.files {
        if !Path::new(file).is_file() {
            return Err(format!("File does not exist: {}", file));
        }
    }

    Ok(())
}


fn sign_single_file(
    signtool: &Path,
    file: &str,
    request: &SignRequest,
) -> SignResult {
    let hash_algorithm = match signtool_hash_algorithm(&request.hash_algorithm) {
        Ok(value) => value,
        Err(error) => {
            return SignResult {
                file: file.to_string(),
                success: false,
                exit_code: None,
                message: error,
            };
        }
    };

    let mut command = Command::new(signtool);

    command
        .arg("sign")
        .arg("/fd")
        .arg(hash_algorithm);

    match request.certificate_source.as_str() {
        "file" => {
            command
                .arg("/f")
                .arg(request.certificate.as_deref().unwrap_or(""));

            if let Some(password) = &request.password {
                if !password.is_empty() {
                    command.arg("/p").arg(password);
                }
            }
        }

        "store" => {
            let thumbprint = request
                .certificate_thumbprint
                .as_deref()
                .unwrap_or("")
                .replace(' ', "");

            command
                .arg("/sha1")
                .arg(thumbprint)
                .arg("/s")
                .arg(
                    request.certificate_store.as_deref().unwrap_or("My")
                );

            if request.certificate_machine_store {
                command.arg("/sm");
            }
        }

        _ => {
            return SignResult {
                file: file.to_string(),
                success: false,
                exit_code: None,
                message: "Unsupported certificate source.".into(),
            };
        }
    }

    if request.timestamp_enabled {
        if let Some(timestamp_url) = &request.timestamp_url {
            command
                .arg("/tr")
                .arg(timestamp_url)
                .arg("/td")
                .arg(hash_algorithm);
        }
    }

    command.arg(file);

    let output = match command.output() {
        Ok(output) => output,
        Err(error) => {
            return SignResult {
                file: file.to_string(),
                success: false,
                exit_code: None,
                message: format!("Failed to execute SignTool: {}", error),
            };
        }
    };

    let exit_code = output.status.code();

    let stdout = String::from_utf8_lossy(&output.stdout)
        .trim()
        .to_string();

    let stderr = String::from_utf8_lossy(&output.stderr)
        .trim()
        .to_string();

    let message = if output.status.success() {
        if stdout.is_empty() {
            "File signed successfully.".to_string()
        } else {
            stdout
        }
    } else if !stderr.is_empty() {
        stderr
    } else if !stdout.is_empty() {
        stdout
    } else {
        "SignTool failed without producing an error message.".to_string()
    };

    SignResult {
        file: file.to_string(),
        success: output.status.success(),
        exit_code,
        message,
    }
}
