#!/usr/bin/env ts-node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const chalk_1 = tslib_1.__importDefault(require("chalk"));
const table_1 = require("table");
const inquirer_1 = tslib_1.__importDefault(require("inquirer"));
const Users_1 = require("./Database/Models/Users");
const users = new Users_1.Users();
// ---------- COMMAND MODE ----------
const args = process.argv.slice(2);
if (args.length > 0) {
    const command = args[0];
    switch (command) {
        case "showAll":
        case "list": {
            const all = users.getAll();
            if (all.length === 0) {
                console.log(chalk_1.default.red("❌ No users found."));
                process.exit(0);
            }
            const data = [
                [chalk_1.default.bold("Name"), chalk_1.default.bold("Age"), chalk_1.default.bold("Occupation"), chalk_1.default.bold("Date Created")],
                ...all.map((u) => [
                    chalk_1.default.green(u.name),
                    chalk_1.default.yellow(u.age.toString()),
                    chalk_1.default.cyan(u.occupation),
                    new Date(u.dateCreated).toLocaleString(),
                ]),
            ];
            console.log(chalk_1.default.blueBright("📋 All Users:"));
            console.log((0, table_1.table)(data));
            process.exit(0);
        }
        case "add":
            users.collectData().then(() => process.exit(0));
            break;
        case "show": {
            const username = args[1];
            if (!username) {
                console.log(chalk_1.default.red("❌ Please provide a username."));
                process.exit(1);
            }
            const user = users.findOne({ name: username });
            if (!user) {
                console.log(chalk_1.default.red(`❌ No user found with name: ${username}`));
                process.exit(1);
            }
            const data = [
                [chalk_1.default.bold("Field"), chalk_1.default.bold("Value")],
                ["Name", chalk_1.default.green(user.name)],
                ["Age", chalk_1.default.yellow(user.age.toString())],
                ["Occupation", chalk_1.default.cyan(user.occupation)],
                ["Date Created", new Date(user.dateCreated).toLocaleString()],
            ];
            console.log(chalk_1.default.blueBright(`ℹ️ User Information: ${username}`));
            console.log((0, table_1.table)(data));
            process.exit(0);
        }
        case "update": {
            const username = args[1];
            if (!username) {
                console.log(chalk_1.default.red("❌ Please provide a username."));
                process.exit(1);
            }
            users.updateUser(username).then(() => process.exit(0));
            break;
        }
        default:
            console.log(chalk_1.default.yellow("⚡ Usage:"));
            console.log(chalk_1.default.cyan("  ts-node cli.ts add        ") + " → Add a user");
            console.log(chalk_1.default.cyan("  ts-node cli.ts showAll    ") + " → Show all users");
            console.log(chalk_1.default.cyan("  ts-node cli.ts show <name>") + " → Show user info");
            console.log(chalk_1.default.cyan("  ts-node cli.ts update <name>") + " → Update user info"); // ✅ new usage line
            process.exit(0);
    }
}
// ---------- MENU MODE ----------
async function mainMenu() {
    console.clear();
    console.log(chalk_1.default.blueBright.bold("=== User Management CLI ===\n"));
    const { action } = await inquirer_1.default.prompt([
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
                console.log(chalk_1.default.red("❌ No users found."));
                break;
            }
            const data = [
                [chalk_1.default.bold("Name"), chalk_1.default.bold("Age"), chalk_1.default.bold("Occupation"), chalk_1.default.bold("Date Created")],
                ...all.map((u) => [
                    chalk_1.default.green(u.name),
                    chalk_1.default.yellow(u.age.toString()),
                    chalk_1.default.cyan(u.occupation),
                    new Date(u.dateCreated).toLocaleString(),
                ]),
            ];
            console.log(chalk_1.default.blueBright("📋 All Users:"));
            console.log((0, table_1.table)(data));
            break;
        }
        case "show": {
            const { username } = await inquirer_1.default.prompt([
                { type: "input", name: "username", message: "Enter the username to show:" },
            ]);
            const user = users.findOne({ name: username });
            if (!user) {
                console.log(chalk_1.default.red(`❌ No user found with name: ${username}`));
                break;
            }
            const data = [
                [chalk_1.default.bold("Field"), chalk_1.default.bold("Value")],
                ["Name", chalk_1.default.green(user.name)],
                ["Age", chalk_1.default.yellow(user.age.toString())],
                ["Occupation", chalk_1.default.cyan(user.occupation)],
                ["Date Created", new Date(user.dateCreated).toLocaleString()],
            ];
            console.log(chalk_1.default.blueBright(`ℹ️ User Information: ${username}`));
            console.log((0, table_1.table)(data));
            break;
        }
        case "update": {
            const { username } = await inquirer_1.default.prompt([
                { type: "input", name: "username", message: "Enter the username to update:" },
            ]);
            await users.updateUser(username);
            break;
        }
        case "delete": {
            const { username } = await inquirer_1.default.prompt([
                { type: "input", name: "username", message: "Enter the username to delete:" },
            ]);
            if (!users.get(username)) {
                console.log(chalk_1.default.red(`❌ No user found with the name: ${username}`));
                break;
            }
            users.deleteUser(username);
            console.log(chalk_1.default.green(`✅ Deleted user ${username}`));
            break;
        }
        case "clear": {
            const all = users.getAll();
            if (all.length === 0) {
                console.log(chalk_1.default.red("❌ No users to delete."));
                break;
            }
            const { confirm } = await inquirer_1.default.prompt([
                {
                    type: "confirm",
                    name: "confirm",
                    message: `Are you sure you want to delete all (${all.length}) users?`,
                },
            ]);
            if (confirm) {
                users.deleteAll();
                console.log(chalk_1.default.green(`✅ Deleted all (${all.length}) users.`));
            }
            else {
                console.log(chalk_1.default.yellow("❌ Cancelled delete all."));
            }
            break;
        }
        case "exit":
            console.log(chalk_1.default.magenta("👋 Goodbye!"));
            process.exit(0);
    }
    // 🔁 loop back to menu after each action
    await inquirer_1.default.prompt([{ type: "input", name: "pause", message: chalk_1.default.gray("Press Enter to return to menu...") }]);
    await mainMenu();
}
mainMenu();
