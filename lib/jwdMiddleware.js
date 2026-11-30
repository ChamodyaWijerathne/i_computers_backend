import jwt from "jsonwebtoken";
//middleware to extract user from token//Authentication Middleware
import dotenv from "dotenv";
import RevokedToken from "../models/revokedToken.js";
import hashToken from "./tokenHash.js";

dotenv.config() //load environment variables from .env file

export default async function authorizeUser(req,res, next) {
	const header = req.header("Authorization")

	if (header == null) {
		next()
		return
	}

	const token = header.replace("Bearer ", "")
	let decoded
	try {
		decoded = jwt.verify(token, process.env.JWT_SECRET)
	} catch {
		res.status(401).json({
			message: "Invalid token. please login again"
		})
		return
	}

	try {
		const revokedToken = await RevokedToken.exists({ tokenHash: hashToken(token) })
		if (revokedToken) {
			res.status(401).json({
				message: "Invalid token. please login again"
			})
			return
		}
		req.user = decoded //attach user info to request object
		next() //move to next middleware or route handler
	} catch (error) {
		next(error)
	}
}
