from src.config import DEFAULT_TAX_RATE, PROMO_CODES

# Règles métier centralisées en constantes (faciles à modifier et à tester)
FREE_SHIPPING_THRESHOLD = 100.0
STANDARD_SHIPPING_FEE = 12.0


def calculate_order_summary(items, promo_code=None, tax_rate=DEFAULT_TAX_RATE):
    # 1. Validation défensive : rejeter immédiatement toute donnée incohérente
    if not isinstance(items, list) or len(items) == 0:
        raise ValueError("La commande doit contenir au moins un article.")
    if tax_rate < 0 or tax_rate > 0.5:
        raise ValueError("Le taux de TVA doit être compris entre 0 et 0.5.")

    # 2. Sous-total brut en vérifiant chaque article (prix >= 0, quantité > 0)
    subtotal = 0.0
    for item in items:
        price = item.get("price", -1)
        qty = item.get("quantity", 0)
        if not isinstance(price, (int, float)) or price < 0 or qty <= 0:
            raise ValueError(f"Article invalide : {item.get('name', 'inconnu')}")
        subtotal += price * qty

    # 3. Normalisation du code promo (" devops20 " -> "DEVOPS20")
    normalized = promo_code.strip().upper() if promo_code else None
    discount_rate = PROMO_CODES.get(normalized, 0.0) if normalized else 0.0
    discount_amount = round(subtotal * discount_rate, 2)
    discounted_subtotal = round(subtotal - discount_amount, 2)

    # 4. Port offert dès 100 € APRÈS remise, puis TVA et total arrondis au centime
    shipping = 0.0 if discounted_subtotal >= FREE_SHIPPING_THRESHOLD else STANDARD_SHIPPING_FEE
    tax = round(discounted_subtotal * tax_rate, 2)
    total = round(discounted_subtotal + tax + shipping, 2)

    return {
        "subtotal": round(subtotal, 2),
        "discount_amount": discount_amount,
        "discounted_subtotal": discounted_subtotal,
        "shipping": shipping,
        "tax": tax,
        "total": total,
        "applied_promo": normalized if discount_rate > 0 else None,
    }
