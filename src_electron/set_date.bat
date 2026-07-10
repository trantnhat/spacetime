@echo off
  net session >nul 2>&1 || (echo Need Administrator authority. & pause & exit)
  date 2026-04-14
  time 02:04:53
  echo Date was changed Successfully!