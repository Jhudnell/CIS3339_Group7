# Backend

This implementation is for NodeJS based on [Express](https://expressjs.com/) and [MongoDB](https://www.mongodb.com/) and uses [mongoose](https://mongoosejs.com/) as the ODM.

## Project setup

Install all dependencies.

    npm install

### Before startup
The committed grading configuration uses MongoDB on `127.0.0.1:27017` and the
`cis3339_group7` database. Install and start MongoDB Community Server on the
grader's computer. The initializer creates the database and collections on first use.

From the backend directory, initialize the database and start the API:

    npm run db:init
    npm start

In a second terminal, open the frontend directory and run:

    npm install
    npm run dev

Open `http://localhost:5173/login`. The frontend uses the API at
`http://localhost:3000`. In Windows PowerShell, use `npm.cmd` if script execution
policy blocks `npm`.

This creates a community center, two clients, two services and two events. One event
starts with a registered client. Sign in as `admin/admin` for editor access or
`user/user` for viewer access. The account-only command is `npm run seed:users`.

Repeat runs preserve existing sample records, including edits and registration
changes. Missing sample records are recreated. The two demo accounts are restored
to their required passwords and roles if needed.

### Compiles and hot-reloads for development

To start up the backend for devlopment run:

    npm start

## Postman Documentation

More details about the API endpoints can be be found at <https://documenter.getpostman.com/view/25012176/2s9Y5Zv1xz>
