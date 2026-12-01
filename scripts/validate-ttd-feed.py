"""Validate a downloaded Things to do snapshot before uploading it to Google.

Usage: python scripts/validate-ttd-feed.py SNAPSHOT.json GOOGLE_SCHEMA.json
Requires jsonschema. Download the schema from Google's Things to do JSON schema page.
Validates the snapshot locally. Never uploads it or accesses booking services.
"""

import argparse
from copy import deepcopy
import json
from pathlib import Path

from jsonschema import Draft7Validator


def duplicate_ids(items, label):
    seen = set()
    for item in items:
        item_id = item["id"]
        if item_id in seen:
            yield f"{label}: duplicate ID {item_id!r}"
        seen.add(item_id)


def validate(feed, schema):
    # Google permits extra fields. Catch misspelled feed keys before submission.
    schema = deepcopy(schema)
    for definition in [schema, *schema.get("definitions", {}).values()]:
        if "properties" in definition:
            definition["additionalProperties"] = False
    errors = [
        f"{error.json_path}: {error.message}"
        for error in Draft7Validator(schema).iter_errors(feed)
    ]
    if errors:
        return errors

    products = feed.get("products", [])
    if not products:
        errors.append("Snapshot has no products")
    metadata = feed["feed_metadata"]
    if metadata.get("total_shards_count") != 1 or metadata.get("shard_id") != 0:
        errors.append("Expected the complete KAMEHAME single-shard snapshot")
    if metadata.get("processing_instruction") != "PROCESS_AS_SNAPSHOT":
        errors.append("Expected PROCESS_AS_SNAPSHOT")
    errors.extend(duplicate_ids(products, "products"))
    for product in products:
        options = product.get("options", [])
        if not options:
            errors.append(f"{product['id']}: missing options")
        errors.extend(duplicate_ids(options, product["id"]))
        for option in options:
            prices = option.get("price_options", [])
            label = f"{product['id']}/{option['id']}"
            if not prices:
                errors.append(f"{label}: missing price options")
            errors.extend(duplicate_ids(prices, label))
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("schema", type=Path)
    args = parser.parse_args()
    try:
        feed = json.loads(args.snapshot.read_text(encoding="utf-8"))
        schema = json.loads(args.schema.read_text(encoding="utf-8"))
        errors = validate(feed, schema)
    except (OSError, ValueError, KeyError) as exc:
        parser.exit(1, f"{exc}\n")
    if errors:
        parser.exit(1, "\n".join(errors) + "\n")
    print(f"Validated {len(feed['products'])} products")


if __name__ == "__main__":
    main()
