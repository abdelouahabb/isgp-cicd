#!/usr/bin/env python3
"""Génère l'inventaire SBOM (dist/sbom.json) de l'image Docker PulseOrder."""

import datetime
import json
import os
import subprocess  # nosec B404

IMAGE_NAME = os.environ.get("IMAGE_NAME", "pulse-order-tornado:1.0.0")


def main() -> None:
    os.makedirs("dist", exist_ok=True)
    # Interroge la liste exacte des paquets Python figés dans l'image Docker
    deps = (
        subprocess.check_output(  # nosec
            ["docker", "run", "--rm", IMAGE_NAME, "pip", "freeze"],
            text=True,
        )
        .strip()
        .splitlines()
    )
    sbom = {
        "service": "pulse-order-tornado",
        "image": IMAGE_NAME,
        "generated_at": datetime.datetime.now(datetime.UTC).isoformat(),
        "packages": deps,
    }
    with open("dist/sbom.json", "w", encoding="utf-8") as fh:
        json.dump(sbom, fh, indent=2)
    print(f"SBOM généré dans dist/sbom.json : {len(deps)} paquets recensés.")


if __name__ == "__main__":
    main()
