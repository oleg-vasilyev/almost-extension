export const pathOfBuildingCodeIn = (page: Document): string | null => {
  const field = page.querySelector<HTMLInputElement>(THE_GUIDES_CODE_FIELD);
  const code = field === null ? NO_CODE : field.value.trim();

  return code === NO_CODE ? null : code;
};

const THE_GUIDES_CODE_FIELD = "input#poe2PobCode";

const NO_CODE = "";
