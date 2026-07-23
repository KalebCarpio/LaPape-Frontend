function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getRegularUnitPrice(product) {
  return toNumber(product?.finalPrice ?? product?.price);
}

export function getWholesaleUnitPrice(product) {
  if (product?.wholesalePrice === null || product?.wholesalePrice === undefined || product?.wholesalePrice === "") {
    return null;
  }

  const parsed = Number(product.wholesalePrice);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getWholesaleMinQuantity(product) {
  const parsed = Number(product?.wholesaleMinQuantity);
  if (!Number.isInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

export function hasWholesalePricing(product) {
  return getWholesaleUnitPrice(product) !== null && getWholesaleMinQuantity(product) !== null;
}

export function getApplicableUnitPrice(product, quantity = 1) {
  const regularPrice = getRegularUnitPrice(product);
  const wholesalePrice = getWholesaleUnitPrice(product);
  const wholesaleMinQuantity = getWholesaleMinQuantity(product);

  if (wholesalePrice === null || wholesaleMinQuantity === null) {
    return regularPrice;
  }

  return Number(quantity) >= wholesaleMinQuantity ? wholesalePrice : regularPrice;
}

export function getPricingBreakdown(product, quantity = 1) {
  const regularPrice = getRegularUnitPrice(product);
  const wholesalePrice = getWholesaleUnitPrice(product);
  const wholesaleMinQuantity = getWholesaleMinQuantity(product);
  const safeQuantity = Math.max(1, Number(quantity) || 1);
  const unitPrice = getApplicableUnitPrice(product, safeQuantity);
  const wholesaleApplied =
    wholesalePrice !== null &&
    wholesaleMinQuantity !== null &&
    safeQuantity >= wholesaleMinQuantity;

  return {
    regularUnitPrice: regularPrice,
    wholesaleUnitPrice: wholesalePrice,
    wholesaleMinQuantity,
    hasWholesale: wholesalePrice !== null && wholesaleMinQuantity !== null,
    wholesaleApplied,
    piecesMissingForWholesale:
      wholesalePrice !== null && wholesaleMinQuantity !== null && safeQuantity < wholesaleMinQuantity
        ? wholesaleMinQuantity - safeQuantity
        : 0,
    unitPrice,
    subtotal: unitPrice * safeQuantity,
  };
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(toNumber(value));
}
