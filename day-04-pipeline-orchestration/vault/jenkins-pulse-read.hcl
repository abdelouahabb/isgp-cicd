# Policy HashiCorp Vault / OpenBao — Moindre Privilège pour Jenkins LTS
# Autorise uniquement la lecture des secrets du projet pulse-order (KV v2)

path "secret/data/pulse-order/*" {
  capabilities = ["read"]
}
