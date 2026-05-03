"use client"
import React, { useState } from 'react'
import axios from 'axios'

export default function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = async (e) => {
    // 1. Prevent the page from refreshing on submit
    e.preventDefault(); 
    
    try {
      // 2. Based on your previous next.config.js, use the correct proxied path
      const response = await axios.post('/api/v1/auth/login', { 
        email: email, 
        password: password 
      });
      console.log("Success:", response.data);
    } catch (error) {
      console.error("Login Error:", error.response?.data || error.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* 3. Pass 'e' (event) into the setEmail/setPassword functions */}
      <input 
        type="email" 
        placeholder="Email"
        value={email} 
        onChange={(e) => setEmail(e.target.value)} 
      />
      <input 
        type="password" 
        placeholder="Password"
        value={password} 
        onChange={(e) => setPassword(e.target.value)} 
      />
      <button type='submit'>Login</button>
    </form>
  )
}
