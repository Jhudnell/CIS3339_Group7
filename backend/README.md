# Backend

This implementation is for NodeJS based on [Express](https://expressjs.com/) and [MongoDB](https://www.mongodb.com/) and uses [mongoose](https://mongoosejs.com/) as the ODM.

## Project setup

Install all dependencies.

    npm install

### Before startup
Start MongoDB. In the backend directory, create `.env` from `.env.example` if needed.
Set `MONGO_URL`, a 24-character hexadecimal `ORG_ID`, and `JWT_SECRET` for your course database.
Run the initializer before starting the API.

    npm run db:init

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
