import jwt from "jsonwebtoken"
import User from "../models/User.js"
import redis from "../config/redis.js"

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies.token

    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" })
    }

    // Check if token is blacklisted
    const blacklisted = await redis.get(`blacklist:${token}`)
    if (blacklisted) {
      return res.status(401).json({ message: "Token is invalid" })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Check Redis cache first
    const cachedUser = await redis.get(`user:${decoded.id}`)

    if (cachedUser) {
      req.user = JSON.parse(cachedUser)
    } else {
      const user = await User.findById(decoded.id).select("-password")
      if (!user) {
        return res.status(401).json({ message: "User not found" })
      }

      // Cache user data for 1 hour
      await redis.setex(`user:${decoded.id}`, 3600, JSON.stringify(user))
      req.user = user
    }

    next()
  } catch (error) {
    res.status(401).json({ message: "Not authorized, token failed" })
  }
}

export const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next()
  } else {
    res.status(403).json({ message: "Not authorized as admin" })
  }
}
