

# Use the latest LTS version of Node.js
FROM node:18-alpine



# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of your application files
COPY . .

# ENV VITE_STRAPI_API_TOKEN "5755bb46d0d7571554614a8c73755f9d4ce9136e6d6ca4bf78046a205ab330f1e0c9a4aa6144dd46fd6617075dbf01b5390777a71a6098a7f4016d3e7f78b5409da308be6150f65e4459f9446421e879853afba760277ce57a29c1a4c6d4f6fa1a8b45adf3db920d6e6647b89980d12531af41ae1aa49853957dd8b5c5ef648f"
# ENV VITE_IMAGE_BASE_URL  ""
# ENV VITE_STRAPI_API_URL "https://api.msrealtorsindia.com/api"



# Expose the port your app runs on
EXPOSE 3000

# Define the command to run your app
CMD ["npm", "run", "dev"]