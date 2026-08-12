/** Корневые разделы главного экрана каталога. */
export const ROOT_CATALOG_SLUGS = {
  drinks: "napitki",
  flour: "muka",
} as const;

export type RootCatalogSlug =
  (typeof ROOT_CATALOG_SLUGS)[keyof typeof ROOT_CATALOG_SLUGS];
