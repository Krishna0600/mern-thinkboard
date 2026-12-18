import ratelimit from "../config/upstash.js";



const rateLimiter = async (req, res, next) => {
    try{
        const {success} = await ratelimit.limit("my-limit-key");

        if(!success){
            return res.status(429).json({
                message:"Too many requests, Please try again later."
            });
        }

        next();
    }catch (error) {
        // Keep the app available if Upstash is temporarily unreachable.
        // Rate limiting is a protective feature, not a dependency for note CRUD.
        console.warn("Rate limiter unavailable; continuing without rate limiting", error);
        next();
    }
}

export default rateLimiter
