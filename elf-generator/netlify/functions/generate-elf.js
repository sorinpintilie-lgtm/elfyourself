import { fal } from '@fal-ai/client';

// Configure fal.ai
fal.config({
  credentials: process.env.FAL_KEY
});

export const handler = async (event, context) => {
  // Handle CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };
  
  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }
  
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }
  
  try {
    const { image, prompt } = JSON.parse(event.body);
    
    if (!image) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'No image provided' })
      };
    }
    
    console.log('Starting elf transformation...');
    
    const result = await fal.subscribe("fal-ai/reve/fast/remix", {
      input: {
        prompt: prompt || "Transform the person into a cheerful Christmas elf with pointy ears, bright green festive outfit with red trim, elf hat with bell, rosy cheeks, and place them in Santa's workshop with toys and presents in the background",
        image_urls: [image],
        num_images: 1,
        output_format: "jpeg",
        guidance_scale: 7.5,
        num_inference_steps: 28
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === "IN_PROGRESS") {
          console.log('Progress:', update.logs?.map(l => l.message).join(', '));
        }
      }
    });
    
    console.log('Transformation complete!');
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result.data)
    };
    
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ 
        error: 'Failed to generate elf image',
        details: error.message 
      })
    };
  }
};