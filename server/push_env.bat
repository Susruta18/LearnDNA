@echo off
cd /d "c:\Users\susru\OneDrive\Desktop\Vibe Coding\server"

echo Adding environment variables to Vercel server project...

echo production | npx vercel env add NODE_ENV production --yes 2>nul
echo mongodb+srv://smartuser:Vdw7OMSxVkXfG7rd@smartassistant-cluster.wgghe0y.mongodb.net/smartassistant_db?retryWrites=true^&w=majority^&appName=smartassistant-cluster | npx vercel env add MONGODB_URI production --yes 2>nul
echo 4f8b92c73e1a6d5f4b8c9d2e1f3a5b7c9d0e2f4a6b8c0d1e3f5a7b9c2d4e6f8a | npx vercel env add JWT_SECRET production --yes 2>nul
echo 7d | npx vercel env add JWT_EXPIRES_IN production --yes 2>nul
echo 7c9d0e2f4a6b8c0d1e3f5a7b9c2d4e6f8a4f8b92c73e1a6d5f4b8c9d2e1f3a5b | npx vercel env add JWT_REFRESH_SECRET production --yes 2>nul
echo 30d | npx vercel env add JWT_REFRESH_EXPIRES_IN production --yes 2>nul
echo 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 | npx vercel env add OPENAI_API_KEY production --yes 2>nul
echo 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 | npx vercel env add GROQ_API_KEY production --yes 2>nul
echo Cloudinary | npx vercel env add CLOUDINARY_CLOUD_NAME production --yes 2>nul
echo 788687878242938 | npx vercel env add CLOUDINARY_API_KEY production --yes 2>nul
echo 1ZYdv5-jlq9VSJiTznoZufTVMkI | npx vercel env add CLOUDINARY_API_SECRET production --yes 2>nul
echo smtp.gmail.com | npx vercel env add SMTP_HOST production --yes 2>nul
echo 587 | npx vercel env add SMTP_PORT production --yes 2>nul
echo susrutachatterjee1@gmail.com | npx vercel env add SMTP_USER production --yes 2>nul
echo chyipfqryipkridb | npx vercel env add SMTP_PASS production --yes 2>nul
echo susrutachatterjee1@gmail.com | npx vercel env add FROM_EMAIL production --yes 2>nul
echo LearnDNA | npx vercel env add FROM_NAME production --yes 2>nul
echo https://client-orpin-three-61.vercel.app | npx vercel env add CLIENT_URL production --yes 2>nul

echo Done adding env vars!
