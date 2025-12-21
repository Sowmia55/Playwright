// Step 1 - Add imports       
import { test, expect } from '@playwright/test';  

// Step 2 - Create a test using request context    
test.only('Demo API POST reques', async({request}) => { 

// Step 3 - Send a POST request along with request body & store response in a variable

const response = await request.post("https://reqres.in/api/users", {
        data: {
            "name": "Raghav",
            "job": "teacher"
        }
  })

// Step 4 - Verify response status code is 201
expect(response.status()).toBe(201);

// Step 5 - Check response contains some text    
const text = await response.text();
expect(text).toContain('Raghav');

// Step 6 - Write response on the console    
console.log(await response.json());

// Step 7 - Run and check results
})