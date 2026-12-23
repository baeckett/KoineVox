use std::fs::File;
use std::io::{Read, Seek, SeekFrom};
use std::path::{Component, PathBuf};
use tauri::http::{header, Response, StatusCode};

fn resolve_r2_root() -> PathBuf {
    if let Ok(custom) = std::env::var("KOINEVOX_R2_DIR") {
        let p = PathBuf::from(custom);
        if p.exists() {
            return p;
        }
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(res_dir) = exe.parent().and_then(|p| p.parent()).map(|p| p.join("Resources/dist-r2")) {
            if res_dir.exists() {
                return res_dir;
            }
        }
    }
    if let Ok(home) = std::env::var("HOME") {
        let app_support = PathBuf::from(home).join("Library/Application Support/app.koinevox.desktop/dist-r2");
        if app_support.exists() {
            return app_support;
        }
    }
    PathBuf::from("/Volumes/MacAPFS/Antigravity/Exploring/KoineVox/dist-r2")
}

fn mime_for(path: &PathBuf) -> &'static str {
    match path.extension().and_then(|e| e.to_str()).unwrap_or("") {
        "m4a" | "mp4" => "audio/mp4",
        "json" => "application/json; charset=utf-8",
        "zip" => "application/zip",
        _ => "application/octet-stream",
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .register_uri_scheme_protocol("koinevox", |_ctx, request| {
            let root = resolve_r2_root();
            let raw_path = request.uri().path().trim_start_matches('/');
            let mut target = root.clone();
            for comp in PathBuf::from(raw_path).components() {
                if let Component::Normal(seg) = comp {
                    target.push(seg);
                }
            }

            let Ok(mut file) = File::open(&target) else {
                return Response::builder()
                    .status(StatusCode::NOT_FOUND)
                    .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
                    .body(Vec::new())
                    .unwrap();
            };

            let Ok(meta) = file.metadata() else {
                return Response::builder()
                    .status(StatusCode::INTERNAL_SERVER_ERROR)
                    .body(Vec::new())
                    .unwrap();
            };

            let total = meta.len();
            let mime = mime_for(&target);

            if let Some(range_val) = request.headers().get(header::RANGE).and_then(|v| v.to_str().ok()) {
                if let Some(spec) = range_val.strip_prefix("bytes=") {
                    let mut parts = spec.split('-');
                    let start: u64 = parts.next().and_then(|s| s.parse().ok()).unwrap_or(0);
                    let end: u64 = parts
                        .next()
                        .and_then(|s| s.parse().ok())
                        .unwrap_or_else(|| total.saturating_sub(1))
                        .min(total.saturating_sub(1));

                    if start <= end && start < total {
                        let len = (end - start + 1) as usize;
                        let mut buf = vec![0u8; len];
                        if file.seek(SeekFrom::Start(start)).is_ok() && file.read_exact(&mut buf).is_ok() {
                            return Response::builder()
                                .status(StatusCode::PARTIAL_CONTENT)
                                .header(header::CONTENT_TYPE, mime)
                                .header(header::ACCEPT_RANGES, "bytes")
                                .header(header::CONTENT_RANGE, format!("bytes {}-{}/{}", start, end, total))
                                .header(header::CONTENT_LENGTH, len.to_string())
                                .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
                                .body(buf)
                                .unwrap();
                        }
                    }
                }
            }

            let mut buf = Vec::with_capacity(total as usize);
            let _ = file.read_to_end(&mut buf);
            Response::builder()
                .status(StatusCode::OK)
                .header(header::CONTENT_TYPE, mime)
                .header(header::ACCEPT_RANGES, "bytes")
                .header(header::CONTENT_LENGTH, buf.len().to_string())
                .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
                .body(buf)
                .unwrap()
        })
        .run(tauri::generate_context!())
        .expect("error while running KoineVox");
}
