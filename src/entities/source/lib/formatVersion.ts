/** «1.0» → «v1.0», «ред. 2026» остаётся как есть. */
export const formatVersion = (version: string) => (/^\d/.test(version) ? `v${version}` : version)
