export function categoryLabel(name, categories, t) {
  if (!name || categories.some((category) => category.name === name && !category.is_default)) return name;
  const key = `category.${name}`;
  const label = t(key);
  return label === key ? name : label;
}
