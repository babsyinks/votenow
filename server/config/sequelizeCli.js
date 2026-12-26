// sequelize-cli cannot read the TypeScript config or its default export.
module.exports = require("../dist/config/config").default;
