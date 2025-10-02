"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Users = void 0;
const tslib_1 = require("tslib");
const inquirer_1 = tslib_1.__importDefault(require("inquirer"));
const Database_1 = require("../Database");
const chalk_1 = tslib_1.__importDefault(require("chalk"));
class Users extends Database_1.DB {
    constructor() {
        super("users", {
            name: "TEXT",
            occupation: "TEXT",
            age: "INTEGER",
            dateCreated: "TEXT",
        }, "name", "users.sql");
    }
    // interactive data collection with inquirer
    async collectData() {
        let name = "";
        while (!name || this.get(name)) {
            const { inputName } = await inquirer_1.default.prompt([
                {
                    type: "input",
                    name: "inputName",
                    message: "👤 What is your name?",
                },
            ]);
            if (!inputName) {
                console.log("❌ No username given, please state your name.");
                continue;
            }
            if (this.get(inputName)) {
                console.log("❌ User already exists in the database.");
                continue;
            }
            name = inputName;
        }
        let age = NaN;
        while (isNaN(age) || age >= 100) {
            const { inputAge } = await inquirer_1.default.prompt([
                {
                    type: "input",
                    name: "inputAge",
                    message: "🎂 How old are you?",
                    validate: (val) => !isNaN(Number(val)) ? true : "Please enter a number.",
                },
            ]);
            age = Number(inputAge);
            if (age >= 100) {
                console.log("❌ Invalid age, must be less than 100.");
                age = NaN;
            }
        }
        const { occupation } = await inquirer_1.default.prompt([
            {
                type: "input",
                name: "occupation",
                message: "💼 What is your occupation?",
            },
        ]);
        const answers = {
            name,
            age,
            occupation,
            dateCreated: new Date().toISOString(),
        };
        this.set(answers.name, answers);
        console.log(`✅ Added ${answers.name} to the database`);
    }
    showAll() {
        const allUsers = this.getAll();
        if (allUsers.length === 0) {
            console.log("❌ No users found.");
            return;
        }
        const formatted = allUsers.map((user) => ({
            Name: user.name,
            Age: user.age,
            Occupation: user.occupation,
            "Date Created": new Date(user.dateCreated).toLocaleString(),
        }));
        console.log("📋 All Users");
        console.log("=".repeat(80));
        console.table(formatted);
    }
    show(username) {
        const user = this.findOne({ name: username });
        if (!user) {
            console.log("❌ No users found.");
            return;
        }
        const formatted = {
            Name: user.name,
            Age: user.age,
            Occupation: user.occupation,
            "Date Created": new Date(user.dateCreated).toLocaleString(),
        };
        console.log("ℹ️ User Information");
        console.log("=".repeat(80));
        console.table(formatted);
    }
    deleteUser(username) {
        if (!this.get(username)) {
            console.log(`❌ No user found with the name: ${username}`);
            return;
        }
        this.delete({ name: username });
        console.log(`✅ Deleted ${username} from the database`);
    }
    deleteAll() {
        const allUsers = this.getAll();
        if (allUsers.length === 0) {
            console.log("❌ No users to delete.");
            return;
        }
        for (const user of allUsers) {
            this.delete({ name: user.name });
        }
        console.log(`✅ Deleted all (${allUsers.length}) users from the database.`);
    }
    async updateUser(username) {
        const user = this.findOne({ name: username });
        if (!user) {
            console.log(chalk_1.default.red(`❌ No user found with the name: ${username}`));
            return;
        }
        console.log(chalk_1.default.blueBright(`✏️ Updating user: ${chalk_1.default.green(user.name)}`));
        const answers = await inquirer_1.default.prompt([
            {
                type: "input",
                name: "name",
                message: "👤 New name:",
                default: user.name,
                validate: (val) => {
                    if (!val.trim())
                        return "Name cannot be empty.";
                    if (val !== user.name && this.get(val))
                        return "That username already exists.";
                    return true;
                },
            },
            {
                type: "input",
                name: "age",
                message: "🎂 New age:",
                default: user.age.toString(),
                validate: (val) => {
                    if (!val.trim())
                        return true; // allow blank → keep default
                    const num = Number(val);
                    if (isNaN(num) || num <= 0 || num >= 100)
                        return "Age must be a valid number under 100.";
                    return true;
                },
            },
            {
                type: "input",
                name: "occupation",
                message: "💼 New occupation:",
                default: user.occupation,
            },
        ]);
        const updated = {
            ...user,
            name: answers.name.trim(),
            age: answers.age ? Number(answers.age) : user.age,
            occupation: answers.occupation.trim(),
            dateCreated: user.dateCreated, // keep original creation date
        };
        // if name was changed, remove old entry
        if (updated.name !== user.name) {
            this.delete({ name: user.name });
        }
        this.set(updated.name, updated);
        console.log(`✅ User ${chalk_1.default.green(user.name)} updated → ${chalk_1.default.cyan(updated.name)}`);
    }
}
exports.Users = Users;
