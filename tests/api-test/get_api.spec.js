// Step 1 - Add imports       
import { test, expect } from '@playwright/test';  

// Step 2 - Create a test using request context    
test.only('Demo API Test', async({request}) => {  
// Step 3 - Send a GET request & store response in a variable 
const response = await request.get('https://reqres.in/api/users/2')

// Step 4 - Verify the status code of the response is 200
expect(response.status()).toBe(200);

// Step 5 - Check response contains some text    
const text = await response.text();
expect(text).toContain('Janet');

// Step 6 - Write response on the console    
console.log(await response.json());

// Step 7 - Run and check results
}) 
