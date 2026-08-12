#!/usr/bin/env tsx
/**
 * Ensure root catalog sections:
 *   - Напитки (napitki) — parent for the existing drinks tree
 *   - Мука (muka)
 *
 * Idempotent. Safe to re-run. Does not delete products.
 *
 *   npx tsx scripts/ensure-root-catalog-categories.ts
 */
import "dotenv/config";
import { prisma } from "../src/lib/db";
import { ROOT_CATALOG_SLUGS } from "../src/lib/catalog/root-categories";

async function ensure_category(
  slug: string,
  name: string,
  parent_id: string | null,
  sort_order: number,
) {
  return prisma.categories.upsert({
    where: { slug },
    update: { name, parent_id, sort_order, is_active: true },
    create: { slug, name, parent_id, sort_order, is_active: true },
  });
}

async function main() {
  const drinks = await ensure_category(
    ROOT_CATALOG_SLUGS.drinks,
    "Напитки",
    null,
    1,
  );
  const flour = await ensure_category(
    ROOT_CATALOG_SLUGS.flour,
    "Мука",
    null,
    2,
  );

  const roots = await prisma.categories.findMany({
    where: { parent_id: null },
    select: { id: true, slug: true, name: true },
  });

  const protected_slugs = new Set<string>([
    ROOT_CATALOG_SLUGS.drinks,
    ROOT_CATALOG_SLUGS.flour,
  ]);

  let reparented = 0;
  for (const root of roots) {
    if (protected_slugs.has(root.slug)) continue;
    await prisma.categories.update({
      where: { id: root.id },
      data: { parent_id: drinks.id },
    });
    reparented += 1;
    console.log(`reparented "${root.name}" (${root.slug}) → Напитки`);
  }

  console.log(
    JSON.stringify(
      {
        drinks: { id: drinks.id, slug: drinks.slug },
        flour: { id: flour.id, slug: flour.slug },
        reparented,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
