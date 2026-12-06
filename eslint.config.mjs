import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTypescript,
  {
    ignores: [
      ".next/**",
      "artifacts/**",
      "cache/**",
      "typechain-types/**",
      "data/**",
      ".blockchain/**",
      ".impeccable/**",
    ],
  },
];

export default eslintConfig;
