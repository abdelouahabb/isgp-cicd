import pytest

from src.pricing import calculate_order_summary


def test_standard_order_below_free_shipping():
    # Contrat vérifié : sous 100 €, les frais de port de 12 € sont facturés
    # 1. ARRANGE (données d'entrée fixes et déterministes)
    items = [{"name": "Clavier", "price": 60, "quantity": 1}]
    # 2. ACT (appel direct à la fonction pure, sans serveur réseau)
    result = calculate_order_summary(items, promo_code=None, tax_rate=0.10)
    # 3. ASSERT (vérification de chaque champ retourné)
    assert result["subtotal"] == 60.0
    assert result["shipping"] == 12.0
    assert result["tax"] == 6.0
    assert result["total"] == 78.0


def test_promo_devops20_and_free_shipping():
    # Contrat vérifié : "devops20" en minuscules applique -20 % ET port offert (>= 100 €)
    items = [{"name": "Livre Cloud", "price": 50, "quantity": 3}]
    result = calculate_order_summary(items, promo_code="devops20", tax_rate=0.08)
    assert result["discounted_subtotal"] == 120.0
    assert result["shipping"] == 0.0
    assert result["total"] == 129.6
    assert result["applied_promo"] == "DEVOPS20"


def test_rejects_empty_cart_and_negative_price():
    # Contrat vérifié : les données invalides doivent lever ValueError
    with pytest.raises(ValueError, match="au moins un article"):
        calculate_order_summary([])

    with pytest.raises(ValueError, match="Article invalide"):
        calculate_order_summary([{"name": "Bug", "price": -5, "quantity": 1}])
