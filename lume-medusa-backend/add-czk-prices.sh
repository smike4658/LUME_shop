#!/bin/bash

# Get auth token
TOKEN=$(curl -s -X POST http://localhost:9000/auth/user/emailpass \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@lume.shop", "password": "admin123"}' | jq -r '.token')

echo "Token obtained"

# List of all variant IDs and their product IDs (from the seed data)
# All have EUR price of 10

# Product: Medusa T-Shirt (prod_01KBDNM9RN6J55P08D4SN08B45)
VARIANTS_TSHIRT="variant_01KBDNM9SPA1P18ZX06JD4PN5G variant_01KBDNM9SPC8F9AYZ6K8XAEWPT variant_01KBDNM9SPESGAH4SRK3V8DW96 variant_01KBDNM9SPGCPDHF186620RZW3 variant_01KBDNM9SPK2P5BAP78Y5C0K5N variant_01KBDNM9SPQHP2555K454YM234 variant_01KBDNM9SPS8268CR90JDMFQSS variant_01KBDNM9SQFSTKQ1YMKPHRTW88"

# Product: Medusa Sweatshirt (prod_01KBDNM9RNAF0ZJJR3WMR3T1H3)
VARIANTS_SWEATSHIRT="variant_01KBDNM9SQ3Z5NNDFQ313HB67N variant_01KBDNM9SQBX864KVT1WN4JP2G variant_01KBDNM9SQXR9XDMJ2J50REVXC variant_01KBDNM9SQYEG1XW86YZAVJ9AV"

# Product: Medusa Sweatpants (prod_01KBDNM9RNHCVTE5HYCKZZCPE2)
VARIANTS_SWEATPANTS="variant_01KBDNM9SQGZBJ2AB0ZWC4W4HY variant_01KBDNM9SQM0HD6K33TK353GH6 variant_01KBDNM9SQMAE2QYD7F9W0DMJC variant_01KBDNM9SQX26W64HT13JJMM2C"

# Product: Medusa Shorts (prod_01KBDNM9RNRWV1D116JR52RJ1D)
VARIANTS_SHORTS="variant_01KBDNM9SQ087DZYFEZ8WBJX22 variant_01KBDNM9SQ86S4SPHQEPV0Z9J0 variant_01KBDNM9SQC18AYTCWQJT8Z800 variant_01KBDNM9SQRYS6NHFYMDKG9ZD0"

update_variant() {
  local PROD_ID=$1
  local VAR_ID=$2

  echo "Updating $VAR_ID..."
  curl -s -X POST "http://localhost:9000/admin/products/$PROD_ID/variants/$VAR_ID" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{"prices": [{"currency_code": "eur", "amount": 10}, {"currency_code": "usd", "amount": 15}, {"currency_code": "czk", "amount": 10}]}' > /dev/null
}

echo "Updating T-Shirt variants..."
for v in $VARIANTS_TSHIRT; do
  update_variant "prod_01KBDNM9RN6J55P08D4SN08B45" "$v"
done

echo "Updating Sweatshirt variants..."
for v in $VARIANTS_SWEATSHIRT; do
  update_variant "prod_01KBDNM9RNAF0ZJJR3WMR3T1H3" "$v"
done

echo "Updating Sweatpants variants..."
for v in $VARIANTS_SWEATPANTS; do
  update_variant "prod_01KBDNM9RNHCVTE5HYCKZZCPE2" "$v"
done

echo "Updating Shorts variants..."
for v in $VARIANTS_SHORTS; do
  update_variant "prod_01KBDNM9RNRWV1D116JR52RJ1D" "$v"
done

echo "Done! Verifying..."

# Verify one product
curl -s -H "x-publishable-api-key: pk_fbc4af861edac5fa9b74314fcd341cbf629136da11f4a5f40545458fed6bab5c" \
  "http://localhost:9000/store/products?region_id=reg_01KBDNWFXFA3XCV3TTKWFNCR84" | jq '.products[0] | {title, variants: [.variants[0] | {title, prices}]}'
