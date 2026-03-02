const httpStatus = require("http-status");
const catchAsync = require("../utils/catchAsync");
const { authService, userService, tokenService } = require("../services");
const { User } = require("../models");
const ApiError = require("../utils/ApiError");

/**
 * Perform the following steps:
 * -  Call the userService to create a new user
 * -  Generate auth tokens for the user
 * -  Send back
 * --- "201 Created" status code
 * --- response in the given format
 *
 * Example response:
 *
 * {
 *  "user": {
 *      "_id": "5f71b31888ba6b128ba16205",
 *      "name": "crio-user",
 *      "email": "crio-user@gmail.com",
 *      "password": "$2a$08$bzJ999eS9JLJFLj/oB4he.0UdXxcwf0WS5lbgxFKgFYtA5vV9I3vC",
 *      "createdAt": "2020-09-28T09:55:36.358Z",
 *      "updatedAt": "2020-09-28T09:55:36.358Z",
 *      "__v": 0
 *  },
 *  "tokens": {
 *      "access": {
 *          "token": "eyJhbGciOiJIUz....",
 *          "expires": "2020-10-22T09:29:01.745Z"
 *      }
 *  }
 *}
 *
 */
const register = catchAsync(async (req, res) => {
  try {
    const newUser = await userService.createUser(req.body);
    const token = await tokenService.generateAuthTokens(newUser);
    const result = {
      user: {
        ...newUser._doc,
      },
      tokens: {
        ...token,
      },
    };
    res.status(201).json(result);
  } catch (error) {
    if (error.statusCode === 200) {
      throw new ApiError(error.statusCode, error.message);
    } else {
      throw new ApiError(httpStatus.BAD_REQUEST);
    }
  }
});

/**
 * Perform the following steps:
 * -  Call the authservice to verify is password and email is valid
 * -  Generate auth tokens
 * -  Send back
 * --- "200 OK" status code
 * --- response in the given format
 *
 * Example response:
 *
 * {
 *  "user": {
 *      "_id": "5f71b31888ba6b128ba16205",
 *      "name": "crio-user",
 *      "email": "crio-user@gmail.com",
 *      "password": "$2a$08$bzJ999eS9JLJFLj/oB4he.0UdXxcwf0WS5lbgxFKgFYtA5vV9I3vC",
 *      "createdAt": "2020-09-28T09:55:36.358Z",
 *      "updatedAt": "2020-09-28T09:55:36.358Z",
 *      "__v": 0
 *  },
 *  "tokens": {
 *      "access": {
 *          "token": "eyJhbGciOiJIUz....",
 *          "expires": "2020-10-22T09:29:01.745Z"
 *      }
 *  }
 *}
 *
 */
const login = catchAsync(async (req, res) => {
  try {
    let { email, password } = req.body;
    console.log(email);
    const validUser = await authService.loginUserWithEmailAndPassword(
      email,
      password
    );
    const token = await tokenService.generateAuthTokens(validUser);

    if (!validUser) {
      throw new ApiError(httpStatus.UNAUTHORIZED);
    } else if (validUser) {
      res.status(httpStatus.OK).json({ user: validUser, tokens: token });
    }
  } catch (error) {
    if (error.statusCode === httpStatus.UNAUTHORIZED) throw error;
    res.status(500);
  }
});

module.exports = {
  register,
  login,
};
