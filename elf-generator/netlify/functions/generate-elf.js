const { fal } = require('@fal-ai/client');

fal.config({
  credentials: process.env.FAL_KEY
});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };
  
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }
  
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }
  
  try {
    const { image, prompt } = JSON.parse(event.body);
    
    if (!image) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'No image provided' }) };
    }
    
    const result = await fal.subscribe("fal-ai/reve/fast/remix", {
      input: {
        prompt: prompt || "Transform into Christmas elf with pointy ears, green outfit, Santa's workshop background",
        image_urls: [image],
        num_images: 1
      }
    });
    
    return { statusCode: 200, headers, body: JSON.stringify(result.data) };
    
  } catch (error) {
    console.error('Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ error: error.message }) };
  }
};