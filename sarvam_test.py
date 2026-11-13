import os
from pathlib import Path
from sarvamai import SarvamAI

# Load SARVAM_API_KEY from .env (simple parser, no extra dependency)
env_file = Path(__file__).parent / ".env"
if env_file.exists():
    for line in env_file.read_text().splitlines():
        if line.strip().startswith("SARVAM_API_KEY="):
            os.environ.setdefault("SARVAM_API_KEY", line.split("=", 1)[1].strip())

key = os.environ.get("SARVAM_API_KEY")
if not key:
    raise SystemExit("SARVAM_API_KEY is not set. Add it to .env first.")

client = SarvamAI(api_subscription_key=key)
response = client.chat.completions(
    model="sarvam-105b-conversations",
    messages=[{"role": "user", "content": "Say hello in one short sentence."}],
)
print(response.choices[0].message.content)
