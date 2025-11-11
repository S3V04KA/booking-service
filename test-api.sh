#!/bin/bash

# Test script for booking API

BASE_URL="http://localhost:3000/api"

echo "Testing Booking API..."
echo ""

# Test 1: Reserve a booking
echo "Test 1: Reserve booking for event_id=1, user_id=user123"
curl -X POST "${BASE_URL}/bookings/reserve" \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": 1,
    "user_id": "user123"
  }' | jq '.'

echo ""
echo ""

# Test 2: Try to reserve again (should fail with 409)
echo "Test 2: Try to reserve again (should fail with 409 Conflict)"
curl -X POST "${BASE_URL}/bookings/reserve" \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": 1,
    "user_id": "user123"
  }' | jq '.'

echo ""
echo ""

# Test 3: Reserve for different user
echo "Test 3: Reserve for different user (user_id=user456)"
curl -X POST "${BASE_URL}/bookings/reserve" \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": 1,
    "user_id": "user456"
  }' | jq '.'

echo ""
echo "Done!"

