"""One bounded HEAD diagnostic for the frozen U228 URL; never a native GET."""
import argparse
import hashlib
import json
import os
import pathlib
import re
import subprocess
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parent.parent
CONTRACT_PATH = "docs/research-data/u228-geographic-quality-and-region-scope-v0.1-2026-12-04.json"
CONTRACT_BLOB = "6be2b43bc82f0e1a5efee54397e23887904928f8"
EXPECTED = {
    "url": "https://download.geofabrik.de/asia/south-korea/south-korea-261201.osm.pbf",
    "bytes": 293269819,
    "md5": "b23bc2ac06625e859820c5b1f757c39d",
    "sha256": "8639ccdfd65cc5068370fff167e123d36d85bab827a96fbfb2641ce3c0cae067",
}
INTEGER_FIELDS = ("http_code", "http_connect", "num_connects")
DECIMAL_FIELDS = ("time_namelookup", "time_connect", "time_appconnect",
                  "time_starttransfer", "time_total", "size_download")
FIELDS = INTEGER_FIELDS + DECIMAL_FIELDS
MARKER = "U228_NUMERIC "
WRITE_OUT = MARKER + json.dumps({key: "%{" + key + "}" for key in FIELDS}) + "\n"
SIGNALS = (
    ("connection_refused", r"\bconnection refused\b"),
    ("network_unreachable", r"\bnetwork is unreachable\b"),
    ("no_route_to_host", r"\bno route to host\b"),
    ("permission_denied_text", r"\bpermission denied\b"),
    ("proxy_dns_failure", r"\bcould not resolve proxy\b"),
    ("host_dns_failure", r"\bcould not resolve host\b"),
    ("proxy_tunnel_failure", r"\b(?:CONNECT tunnel failed|Proxy CONNECT aborted)\b"),
    ("timeout_text", r"\b(?:timed out|timeout was reached)\b"),
    ("certificate_failure", r"\b(?:SSL certificate problem|certificate verify failed)\b"),
    ("explicit_policy_denial_text", r"\b(?:blocked by (?:network |security |egress )?policy|(?:host|domain|destination) (?:is )?not (?:in|on) (?:the )?allowlist|allowlist (?:denied|blocked|violation))\b"),
)

def git_blob(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def verify_contract(root=ROOT):
    data = (root / CONTRACT_PATH).read_bytes()
    if git_blob(data) != CONTRACT_BLOB:
        raise ValueError("source contract pin mismatch")
    source = json.loads(data)["experiment"]["input"]
    if any(source.get(key) != value for key, value in EXPECTED.items()):
        raise ValueError("source input mismatch")
    return source

def command(source):
    # Do not change proxy, DNS, address family, TLS trust, credentials or environment.
    # Do not follow redirects, retry, issue GET, request a range, or retain headers/body.
    return ["curl", "--head", "--fail", "--silent", "--show-error", "--no-location",
            "--retry", "0", "--connect-timeout", "10", "--max-time", "30",
            "--output", os.devnull, "--write-out", WRITE_OUT, source["url"]]

def numeric_metadata(stdout):
    text = stdout.decode("utf-8", "replace") if isinstance(stdout, bytes) else (stdout or "")
    lines = [line[len(MARKER):] for line in text.splitlines()
             if line.startswith(MARKER) and len(line) <= 4096]
    result = dict.fromkeys(FIELDS)
    if len(lines) != 1:
        return result
    try:
        raw = json.loads(lines[0])
    except (ValueError, TypeError):
        return result
    if not isinstance(raw, dict):
        return result
    for key in FIELDS:
        value = raw.get(key)
        if not isinstance(value, str):
            continue
        if key in INTEGER_FIELDS and re.fullmatch(r"[0-9]{1,6}", value):
            number = int(value)
            if 0 <= number <= (599 if key.startswith("http_") else 100):
                result[key] = number
        elif key in DECIMAL_FIELDS and re.fullmatch(r"[0-9]{1,9}(?:\.[0-9]{1,9})?", value):
            number = float(value)
            if 0 <= number <= (300000000 if key == "size_download" else 60):
                result[key] = number
    return result

def classify(exit_code, stderr, metrics, wrapper_status="completed"):
    # Raw stderr is never returned or printed. Only closed vocabulary leaves this function.
    error = stderr.decode("utf-8", "replace") if isinstance(stderr, bytes) else (stderr or "")
    error = error[:16384]
    signals = [name for name, pattern in SIGNALS if re.search(pattern, error, re.I)]
    target = "unidentified"
    match = re.search(r"\bFailed to connect to ([^\s]+) port\b", error, re.I)
    if match:
        target = ("pinned_source_host" if match.group(1).lower() == urlsplit(EXPECTED["url"]).hostname
                  else "other_host_unidentified")
    http = metrics.get("http_code") or 0
    connect = metrics.get("http_connect") or 0
    if wrapper_status != "completed":
        outcome = wrapper_status
    elif connect >= 400:
        outcome = "proxy_connect_http_error"
    elif http in (405, 501):
        outcome = "head_unsupported_or_not_allowed_http"
    elif http >= 400:
        outcome = "http_error_response"
    elif 300 <= http < 400:
        outcome = "redirect_not_followed"
    elif 200 <= http < 300 and exit_code == 0:
        outcome = "head_http_response_received"
    else:
        outcome = {5: "proxy_name_resolution_failed", 6: "host_name_resolution_failed",
                   7: "connection_failed", 22: "http_error_code_unavailable",
                   28: "operation_timed_out", 35: "tls_handshake_failed",
                   60: "tls_certificate_verification_failed"}.get(exit_code, "other_transport_result")
    return {
        "outcome": outcome, "curlExit": exit_code, "stderrSignals": signals,
        "reportedConnectionTargetClass": target,
        "explicitPolicyDenialTextObserved": "explicit_policy_denial_text" in signals,
        "actualAllowlistCauseConfirmed": False,
        "policyMeaning": "Text/code observations only; generic curl 7 or HTTP 403 does not establish an allowlist or security-policy cause.",
    }

def observation(exit_code, stdout, stderr, wrapper_status="completed"):
    metrics = numeric_metadata(stdout)
    return {
        "schema": "u228-frozen-source-head-diagnostic-v1",
        "scope": "one bounded HEAD diagnostic; no source acquisition or product admission",
        "sourceContract": {
            "path": CONTRACT_PATH, "gitBlob": CONTRACT_BLOB, "pointer": "/experiment/input",
            "expectedBytes": EXPECTED["bytes"], "expectedMd5": EXPECTED["md5"],
            "expectedSha256": EXPECTED["sha256"],
            "sourceUrlPublished": False,
        },
        "request": {"method": "HEAD", "logicalRequestLimit": 1, "retryCount": 0,
                    "followRedirects": False, "connectTimeoutSeconds": 10, "totalTimeoutSeconds": 30,
                    "networkProxyDnsTlsEnvironmentModified": False},
        "diagnosis": classify(exit_code, stderr, metrics, wrapper_status),
        "numericCurlMetadata": metrics,
        "sourceVerified": False, "nativeGetAttempted": False,
        "sourceObjectEvidenceExported": False, "actualRegionPackageId": None,
        "responseBodyRetainedBytes": 0, "responseHeadersPublished": False,
        "rawStderrPublished": False, "environmentPublished": False,
        "limitations": [
            "HEAD success does not validate GET access, the pinned PBF bytes/hash, object evidence, or native regression.",
            "Redirects are recorded without following them. 405/501 is distinct from a connection failure.",
            "HTTP and CONNECT codes can describe origin or intermediary behavior; no automatic allowlist attribution.",
            "Timings refer to curl stages and may include a proxy. Missing/zero timings do not prove a specific network boundary.",
            "No fallback, repeated request, proxy/DNS/TLS change, alternate source, or full-download retry is performed.",
        ],
    }

def run_head_once():
    source = verify_contract()
    try:
        result = subprocess.run(command(source), capture_output=True, timeout=35)
        return observation(result.returncode, result.stdout, result.stderr)
    except subprocess.TimeoutExpired as exc:
        return observation(None, exc.stdout, exc.stderr, "wrapper_timeout")
    except OSError:
        return observation(None, b"", b"", "local_tool_execution_failed")

def selftest():
    checks = []
    def check(name, condition):
        if not condition:
            raise AssertionError(name)
        checks.append(name)
    def metadata(http="000", connect="000", **extra):
        values = {key: "0" for key in FIELDS}
        values.update(http_code=http, http_connect=connect, **extra)
        return (MARKER + json.dumps(values) + "\n").encode()
    command_line = command(EXPECTED)
    check("single_pinned_HEAD", command_line.count(EXPECTED["url"]) == 1 and "--head" in command_line)
    check("bounded_no_retry_no_redirect", command_line[command_line.index("--retry")+1] == "0"
          and "--no-location" in command_line and command_line[command_line.index("--max-time")+1] == "30")
    check("no_security_overrides", not any(option in command_line for option in
          ("--insecure", "--proxy", "--noproxy", "--resolve", "--connect-to", "--ipv4", "--ipv6",
           "--cacert", "--config", "--disable", "--header", "--user", "--proxy-user", "--location")))
    check("headers_body_discarded", command_line[command_line.index("--output")+1] == os.devnull)
    secret = "SecretUser:SecretPassword@proxy.private.example /private/path Bearer_secret https://example.invalid/?key=SecretQuery"
    failed = observation(7, metadata(), ("curl: (7) Failed to connect to proxy.private.example port 443: Connection refused\n" + secret).encode())
    check("connect_failure_classified", failed["diagnosis"]["outcome"] == "connection_failed"
          and failed["diagnosis"]["stderrSignals"] == ["connection_refused"])
    check("private_target_not_named", failed["diagnosis"]["reportedConnectionTargetClass"] == "other_host_unidentified")
    check("sensitive_error_not_serialized", not any(value in json.dumps(failed) for value in
          ("SecretUser", "SecretPassword", "proxy.private.example", "/private/path", "Bearer_secret", "SecretQuery")))
    direct = observation(7, metadata(), b"curl: (7) Failed to connect to download.geofabrik.de port 443")
    check("pinned_target_class_only", direct["diagnosis"]["reportedConnectionTargetClass"] == "pinned_source_host"
          and "download.geofabrik.de" not in json.dumps(direct))
    for http in ("405", "501"):
        check("HEAD_status_"+http, observation(22, metadata(http), b"")["diagnosis"]["outcome"] == "head_unsupported_or_not_allowed_http")
    check("403_not_allowlist_proof", not observation(22, metadata("403"), b"")["diagnosis"]["actualAllowlistCauseConfirmed"])
    check("proxy_CONNECT_distinct", observation(56, metadata("000", "407"), b"CONNECT tunnel failed")["diagnosis"]["outcome"] == "proxy_connect_http_error")
    check("redirect_no_follow", observation(0, metadata("302"), b"")["diagnosis"]["outcome"] == "redirect_not_followed")
    check("DNS_distinct", observation(6, metadata(), b"Could not resolve host")["diagnosis"]["outcome"] == "host_name_resolution_failed")
    check("TLS_distinct", observation(60, metadata(), b"SSL certificate problem")["diagnosis"]["outcome"] == "tls_certificate_verification_failed")
    check("HEAD_success_not_source_success", observation(0, metadata("200"), b"")["sourceVerified"] is False)
    policy = observation(7, metadata(), b"blocked by network policy")
    check("explicit_text_not_cause_proof", policy["diagnosis"]["explicitPolicyDenialTextObserved"]
          and not policy["diagnosis"]["actualAllowlistCauseConfirmed"])
    polluted = MARKER + json.dumps({"http_code": secret, "time_total": "nan", "remote_ip": secret}) + "\n"
    check("numeric_allowlist", numeric_metadata(polluted) == dict.fromkeys(FIELDS))
    check("wrapper_timeout_safe", observation(None, None, secret, "wrapper_timeout")["diagnosis"]["outcome"] == "wrapper_timeout")
    check("malformed_metadata_safe", numeric_metadata(MARKER+"[]") == dict.fromkeys(FIELDS))
    return {"checks": len(checks), "names": checks, "networkRequests": 0}

def main():
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--self-test", action="store_true")
    group.add_argument("--head-once", action="store_true")
    parser.add_argument("--output", type=pathlib.Path)
    args = parser.parse_args()
    if args.self_test:
        if args.output is not None:
            parser.error("--output is only for --head-once")
        print("U228_HEAD_DIAGNOSTIC_SELFTEST " + json.dumps(selftest(), sort_keys=True))
        return
    try:
        report = run_head_once()
    except (OSError, ValueError, TypeError, KeyError):
        # No exception message, source URL, stderr, headers, credentials or path is printed.
        report = {"schema": "u228-frozen-source-head-diagnostic-v1",
                  "scope": "diagnostic blocked before source request",
                  "diagnosis": {"outcome": "local_contract_or_setup_failure"},
                  "sourceVerified": False, "nativeGetAttempted": False}
    encoded = json.dumps(report, sort_keys=True, allow_nan=False) + "\n"
    if args.output is not None:
        try:
            args.output.parent.mkdir(parents=True, exist_ok=True)
            with args.output.open("x", encoding="utf-8") as handle:
                handle.write(encoded)
        except OSError:
            print("U228_HEAD_DIAGNOSTIC_OUTPUT_WRITE_FAILED")
            raise SystemExit(1)
    print("U228_HEAD_DIAGNOSTIC " + encoded.strip())
    # A recorded network failure is a valid diagnostic result, never an acquisition pass.

if __name__ == "__main__":
    main()
