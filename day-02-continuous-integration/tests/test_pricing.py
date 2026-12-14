import pytest

import src.pricing as pricing_module
from src.pricing import calculate_order_summary


# 1. FIXTURE (@pytest.fixture) : fournit un panier propre et réutilisable sans duplication
@pytest.fixture
def sample_cart():
    return [{"name": "Livre Cloud", "price": 50, "quantity": 3}]


def test_standard_order_below_free_shipping():
    # Modèle AAA — Contrat : sous 100 €, les frais de port de 12 € DOIVENT être facturés
    # 1. ARRANGE (données d'entrée fixes et déterministes)
    items = [{"name": "Clavier", "price": 60, "quantity": 1}]
    # 2. ACT (appel direct à la fonction pure, sans serveur réseau)
    result = calculate_order_summary(items, promo_code=None, tax_rate=0.10)
    # 3. ASSERT (vérification de chaque champ retourné)
    assert result["subtotal"] == 60.0
    assert result["shipping"] == 12.0
    assert result["tax"] == 6.0
    assert result["total"] == 78.0


# 2. PARAMÉTRAGE (@pytest.mark.parametrize) : 1 seule fonction -> 4 scénarios promo exécutés
@pytest.mark.parametrize(
    "code,expected_promo,expected_discounted,expected_total",
    [
        ("devops20", "DEVOPS20", 120.0, 129.6),
        ("  BOOTCAMP10 ", "BOOTCAMP10", 135.0, 145.8),
        ("INCONNU", None, 150.0, 162.0),
        (None, None, 150.0, 162.0),
    ],
)
def test_promo_codes_parametrized(
    sample_cart, code, expected_promo, expected_discounted, expected_total
):
    result = calculate_order_summary(sample_cart, promo_code=code, tax_rate=0.08)
    assert result["applied_promo"] == expected_promo
    assert result["discounted_subtotal"] == expected_discounted
    assert result["shipping"] == 0.0
    assert result["total"] == expected_total


# 3. MONKEYPATCH : modifie une constante pour UN seul test sans polluer les autres
def test_custom_shipping_fee_with_monkeypatch(monkeypatch):
    monkeypatch.setattr(pricing_module, "STANDARD_SHIPPING_FEE", 25.0)
    result = calculate_order_summary([{"name": "Câble", "price": 20, "quantity": 1}], tax_rate=0.0)
    assert result["shipping"] == 25.0
    assert result["total"] == 45.0


def test_rejects_empty_cart_and_negative_price():
    # Contrat d'erreur : les données invalides doivent lever ValueError
    with pytest.raises(ValueError, match="au moins un article"):
        calculate_order_summary([])

    with pytest.raises(ValueError, match="Article invalide"):
        calculate_order_summary([{"name": "Bug", "price": -5, "quantity": 1}])
