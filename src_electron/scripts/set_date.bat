@echo off
net session >nul 2>&1 || (echo Need Administrator authority. & pause & exit)
date 2025-06-07
time 21:33:35
echo Date was changed Successfully!
