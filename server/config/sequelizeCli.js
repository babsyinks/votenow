// Migrate the same database that the server uses.
require("dotenv").config({ quiet: true });

// sequelize-cli cannot read the TypeScript config or its default export.
module.exports = require("../dist/config/config").default;
