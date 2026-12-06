import pytest
from src.pricing import calculate_order_summary


def test_standard_order_below_free_shipping():
    items = [{"name": "Clavier", "price": 60, "quantity": 1}]
    result = calculate_order_summary(items, promo_code=None, tax_rate=0.10)
    assert result["subtotal"] == 60.0
    assert result["shipping"] == 12.0
    assert result["tax"] == 6.0
    assert result["total"] == 78.0


def test_promo_devops20_and_free_shipping():
    items = [{"name": "Livre Cloud", "price": 50, "quantity": 3}]
    result = calculate_order_summary(items, promo_code="devops20", tax_rate=0.08)
    assert result["discounted_subtotal"] == 120.0
    assert result["shipping"] == 0.0
    assert result["total"] == 129.6
    assert result["applied_promo"] == "DEVOPS20"


def test_rejects_empty_cart_and_negative_price():
    with pytest.raises(ValueError, match="au moins un article"):
        calculate_order_summary([])

    with pytest.raises(ValueError, match="Article invalide"):
        calculate_order_summary([{"name": "Bug", "price": -5, "quantity": 1}])
