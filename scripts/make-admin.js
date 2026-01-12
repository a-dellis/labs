const { sequelize, User } = require("../src/models");

(async () => {
  try {
    const email = process.argv[2];
    if (!email) {
      console.log("Usage: node scripts/make-admin.js user@mail.com");
      process.exit(1);
    }

    await sequelize.authenticate();
    await sequelize.sync();

    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    if (!user) {
      console.log("User not found:", email);
      process.exit(1);
    }

    user.role = "ADMIN";
    await user.save();

    console.log("OK: set ADMIN for", user.email);
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
