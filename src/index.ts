#!/usr/bin/env ts-node

import chalk from "chalk";
import { table } from "table";
import inquirer from "inquirer";
import { Users } from "./Database/Models/Users";

const users = new Users();

const args = process.argv.slice(2);

if (args.length > 0) {
  const command = args[0];

  switch (command) {
    case "showAll":
    case "list": {
      const all = users.getAll();
      if (all.length === 0) {
        console.log(chalk.red("❌ No users found."));
        process.exit(0);
      }
      const data = [
        [chalk.bold("Name"), chalk.bold("Age"), chalk.bold("Occupation"), chalk.bold("Date Created")],
        ...all.map((u) => [
          chalk.green(u.name),
          chalk.yellow(u.age.toString()),
          chalk.cyan(u.occupation),
          new Date(u.dateCreated).toLocaleString(),
        ]),
      ];
      console.log(chalk.blueBright("📋 All Users:"));
      console.log(table(data));
      process.exit(0);
    }

    case "add":
      users.collectData().then(() => process.exit(0));
      break;

    case "show": {
      const username = args[1];
      if (!username) {
        console.log(chalk.red("❌ Please provide a username."));
        process.exit(1);
      }
      const user = users.findOne({ name: username });
      if (!user) {
        console.log(chalk.red(`❌ No user found with name: ${username}`));
        process.exit(1);
      }
      const data = [
        [chalk.bold("Field"), chalk.bold("Value")],
        ["Name", chalk.green(user.name)],
        ["Age", chalk.yellow(user.age.toString())],
        ["Occupation", chalk.cyan(user.occupation)],
        ["Date Created", new Date(user.dateCreated).toLocaleString()],
      ];
      console.log(chalk.blueBright(`ℹ️ User Information: ${username}`));
      console.log(table(data));
      process.exit(0);
    }

    case "update": {
      const username = args[1];
      if (!username) {
        console.log(chalk.red("❌ Please provide a username."));
        process.exit(1);
      }
      users.updateUser(username).then(() => process.exit(0));
      break;
    }

    default:
      console.log(chalk.yellow("⚡ Usage:"));
      console.log(chalk.cyan("  ts-node cli.ts add        ") + " → Add a user");
      console.log(chalk.cyan("  ts-node cli.ts showAll    ") + " → Show all users");
      console.log(chalk.cyan("  ts-node cli.ts show <name>") + " → Show user info");
      console.log(chalk.cyan("  ts-node cli.ts update <name>") + " → Update user info"); // ✅ new usage line
      process.exit(0);
  }
}

async function mainMenu() {
  console.clear();
  console.log(chalk.blueBright.bold("=== User Management CLI ===\n"));

  const { action } = await inquirer.prompt([
    {
      type: "list",
      name: "action",
      message: "What do you want to do?",
      choices: [
        { name: "➕ Add User", value: "add" },
        { name: "📋 Show All Users", value: "list" },
        { name: "ℹ️ Show User by Name", value: "show" },
        { name: "✏️ Update User", value: "update" }, // ✅ new menu option
        { name: "🗑️ Delete User", value: "delete" },
        { name: "🔥 Delete All Users", value: "clear" },
        { name: "🚪 Exit", value: "exit" },
      ],
    },
  ]);

  switch (action) {
    case "add":
      await users.collectData();
      break;

    case "list": {
      const all = users.getAll();
      if (all.length === 0) {
        console.log(chalk.red("❌ No users found."));
        break;
      }
      const data = [
        [chalk.bold("Name"), chalk.bold("Age"), chalk.bold("Occupation"), chalk.bold("Date Created")],
        ...all.map((u) => [
          chalk.green(u.name),
          chalk.yellow(u.age.toString()),
          chalk.cyan(u.occupation),
          new Date(u.dateCreated).toLocaleString(),
        ]),
      ];
      console.log(chalk.blueBright("📋 All Users:"));
      console.log(table(data));
      break;
    }

    case "show": {
      const { username } = await inquirer.prompt([
        { type: "input", name: "username", message: "Enter the username to show:" },
      ]);
      const user = users.findOne({ name: username });
      if (!user) {
        console.log(chalk.red(`❌ No user found with name: ${username}`));
        break;
      }
      const data = [
        [chalk.bold("Field"), chalk.bold("Value")],
        ["Name", chalk.green(user.name)],
        ["Age", chalk.yellow(user.age.toString())],
        ["Occupation", chalk.cyan(user.occupation)],
        ["Date Created", new Date(user.dateCreated).toLocaleString()],
      ];
      console.log(chalk.blueBright(`ℹ️ User Information: ${username}`));
      console.log(table(data));
      break;
    }

    case "update": {
      const { username } = await inquirer.prompt([
        { type: "input", name: "username", message: "Enter the username to update:" },
      ]);
      await users.updateUser(username);
      break;
    }

    case "delete": {
      const { username } = await inquirer.prompt([
        { type: "input", name: "username", message: "Enter the username to delete:" },
      ]);
      if (!users.get(username)) {
        console.log(chalk.red(`❌ No user found with the name: ${username}`));
        break;
      }
      users.deleteUser(username);
      console.log(chalk.green(`✅ Deleted user ${username}`));
      break;
    }

    case "clear": {
      const all = users.getAll();
      if (all.length === 0) {
        console.log(chalk.red("❌ No users to delete."));
        break;
      }
      const { confirm } = await inquirer.prompt([
        {
          type: "confirm",
          name: "confirm",
          message: `Are you sure you want to delete all (${all.length}) users?`,
        },
      ]);
      if (confirm) {
        users.deleteAll();
        console.log(chalk.green(`✅ Deleted all (${all.length}) users.`));
      } else {
        console.log(chalk.yellow("❌ Cancelled delete all."));
      }
      break;
    }

    case "exit":
      console.log(chalk.magenta("👋 Goodbye!"));
      process.exit(0);
  }

  await inquirer.prompt([{ type: "input", name: "pause", message: chalk.gray("Press Enter to return to menu...") }]);
  await mainMenu();
}

mainMenu();
