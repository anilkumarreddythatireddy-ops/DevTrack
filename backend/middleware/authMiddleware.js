
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
    try {
        const authorization =
            req.headers.authorization || "";

        const match = authorization.match(
            /^Bearer\s+(\S+)$/i
        );

        if (!match) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required"
            });
        }

        const token = match[1];

        let decoded;

        try {
            decoded = jwt.verify(
                token,
                process.env.JWT_SECRET,
                {
                    algorithms: ["HS256"],
                    issuer: "devtrack-api",
                    audience: "devtrack-client"
                }
            );
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        if (
            typeof decoded.sub !== "string" ||
            !/^[a-fA-F0-9]{24}$/.test(decoded.sub)
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
        }

        // Fetch authenticated user from MongoDB
        const user = await User.findById(decoded.sub);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found"
            });
        }

        // Attach user to request
        req.user = user;

        // Continue to protected controller
        next();

    } catch (error) {
        next(error);
    }
};

module.exports = { protect };
