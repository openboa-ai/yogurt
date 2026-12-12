"use client";
import {
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  LivingCultureAvatar
} from "./chunk-OCDTFP2Q.js";
import {
  words
} from "./chunk-5GJUJT3P.js";
import {
  Inline
} from "./chunk-NB4ZIF2J.js";

// packages/web/src/identity/identity.tsx
import { useId, useLayoutEffect, useRef, useState } from "react";

// packages/web/src/identity/art-data.ts
var marks = {
  "openboa": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSJub25lIiByb2xlPSJpbWciIGFyaWEtbGFiZWw9Ik9wZW5Cb2EiPgogIDx0aXRsZT5PcGVuQm9hPC90aXRsZT4KICA8ZGVmcz4KICAgIDxtYXNrIGlkPSJvcGVuYm9hLWFzdGVyaXNrLTYiPgogICAgICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2ZmZiIvPgogICAgICA8bGluZSB4MT0iNTAiIHkxPSI1MCIgeDI9IjUwLjAwIiB5Mj0iMjEuMjAiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxMC42IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPgogICAgICA8bGluZSB4MT0iNTAiIHkxPSI1MCIgeDI9IjczLjU5IiB5Mj0iMzMuNDgiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxMC42IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPgogICAgICA8bGluZSB4MT0iNTAiIHkxPSI1MCIgeDI9IjczLjU5IiB5Mj0iNjYuNTIiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxMC42IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPgogICAgICA8bGluZSB4MT0iNTAiIHkxPSI1MCIgeDI9IjUwLjAwIiB5Mj0iNzguODAiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxMC42IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPgogICAgICA8bGluZSB4MT0iNTAiIHkxPSI1MCIgeDI9IjI2LjQxIiB5Mj0iNjYuNTIiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxMC42IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPgogICAgICA8bGluZSB4MT0iNTAiIHkxPSI1MCIgeDI9IjI2LjQxIiB5Mj0iMzMuNDgiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxMC42IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPgogICAgICA8Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI1LjA5IiBmaWxsPSIjMDAwIi8+CiAgICA8L21hc2s+CiAgPC9kZWZzPgogIDxyZWN0IHg9IjgiIHk9IjgiIHdpZHRoPSI4NCIgaGVpZ2h0PSI4NCIgcng9IjIyIiBmaWxsPSIjRUI4NDM0IiBtYXNrPSJ1cmwoI29wZW5ib2EtYXN0ZXJpc2stNikiLz4KPC9zdmc+Cg==",
  "openboaGeometric": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSJub25lIiByb2xlPSJpbWciIGFyaWEtbGFiZWw9Ik9wZW5Cb2EiPgogIDx0aXRsZT5PcGVuQm9hPC90aXRsZT4KICA8c3R5bGU+OnJvb3R7Y29sb3I6IzE0MTQxNH1AbWVkaWEocHJlZmVycy1jb2xvci1zY2hlbWU6ZGFyayl7OnJvb3R7Y29sb3I6I0VGRUZFRn19PC9zdHlsZT4KICA8Y2lyY2xlIGN4PSIyNi4xNSIgY3k9IjEwLjI1IiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9IjM0LjEwIiBjeT0iMTAuMjUiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iNDIuMDUiIGN5PSIxMC4yNSIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSI1MC4wMCIgY3k9IjEwLjI1IiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9IjU3Ljk1IiBjeT0iMTAuMjUiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iNjUuOTAiIGN5PSIxMC4yNSIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSI3My44NSIgY3k9IjEwLjI1IiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9IjE4LjIwIiBjeT0iMTguMjAiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iMjYuMTUiIGN5PSIxOC4yMCIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSIzNC4xMCIgY3k9IjE4LjIwIiByPSIxLjg1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC42OCIvPgogIDxjaXJjbGUgY3g9IjQyLjA1IiBjeT0iMTguMjAiIHI9IjEuODUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjY4Ii8+CiAgPGNpcmNsZSBjeD0iNTAuMDAiIGN5PSIxOC4yMCIgcj0iMS44NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuNjgiLz4KICA8Y2lyY2xlIGN4PSI1Ny45NSIgY3k9IjE4LjIwIiByPSIxLjg1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC42OCIvPgogIDxjaXJjbGUgY3g9IjY1LjkwIiBjeT0iMTguMjAiIHI9IjEuODUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjY4Ii8+CiAgPGNpcmNsZSBjeD0iNzMuODUiIGN5PSIxOC4yMCIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSI4MS44MCIgY3k9IjE4LjIwIiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9IjEwLjI1IiBjeT0iMjYuMTUiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iMTguMjAiIGN5PSIyNi4xNSIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSIyNi4xNSIgY3k9IjI2LjE1IiByPSIxLjg1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC42OCIvPgogIDxjaXJjbGUgY3g9IjM0LjEwIiBjeT0iMjYuMTUiIHI9IjIuMjUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIxIi8+CiAgPGNpcmNsZSBjeD0iNDIuMDUiIGN5PSIyNi4xNSIgcj0iMi4yNSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjEiLz4KICA8Y2lyY2xlIGN4PSI1Ny45NSIgY3k9IjI2LjE1IiByPSIyLjI1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMSIvPgogIDxjaXJjbGUgY3g9IjY1LjkwIiBjeT0iMjYuMTUiIHI9IjIuMjUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIxIi8+CiAgPGNpcmNsZSBjeD0iNzMuODUiIGN5PSIyNi4xNSIgcj0iMS44NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuNjgiLz4KICA8Y2lyY2xlIGN4PSI4MS44MCIgY3k9IjI2LjE1IiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9Ijg5Ljc1IiBjeT0iMjYuMTUiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iMTAuMjUiIGN5PSIzNC4xMCIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSIxOC4yMCIgY3k9IjM0LjEwIiByPSIxLjg1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC42OCIvPgogIDxjaXJjbGUgY3g9IjQyLjA1IiBjeT0iMzQuMTAiIHI9IjIuMjUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIxIi8+CiAgPGNpcmNsZSBjeD0iNTcuOTUiIGN5PSIzNC4xMCIgcj0iMi4yNSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjEiLz4KICA8Y2lyY2xlIGN4PSI4MS44MCIgY3k9IjM0LjEwIiByPSIxLjg1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC42OCIvPgogIDxjaXJjbGUgY3g9Ijg5Ljc1IiBjeT0iMzQuMTAiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iMTAuMjUiIGN5PSI0Mi4wNSIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSIxOC4yMCIgY3k9IjQyLjA1IiByPSIxLjg1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC42OCIvPgogIDxjaXJjbGUgY3g9IjI2LjE1IiBjeT0iNDIuMDUiIHI9IjIuMjUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIxIi8+CiAgPGNpcmNsZSBjeD0iNzMuODUiIGN5PSI0Mi4wNSIgcj0iMi4yNSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjEiLz4KICA8Y2lyY2xlIGN4PSI4MS44MCIgY3k9IjQyLjA1IiByPSIxLjg1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC42OCIvPgogIDxjaXJjbGUgY3g9Ijg5Ljc1IiBjeT0iNDIuMDUiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iMTAuMjUiIGN5PSI1MC4wMCIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSIxOC4yMCIgY3k9IjUwLjAwIiByPSIxLjg1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC42OCIvPgogIDxjaXJjbGUgY3g9IjI2LjE1IiBjeT0iNTAuMDAiIHI9IjIuMjUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIxIi8+CiAgPGNpcmNsZSBjeD0iMzQuMTAiIGN5PSI1MC4wMCIgcj0iMi4yNSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjEiLz4KICA8Y2lyY2xlIGN4PSI2NS45MCIgY3k9IjUwLjAwIiByPSIyLjI1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMSIvPgogIDxjaXJjbGUgY3g9IjczLjg1IiBjeT0iNTAuMDAiIHI9IjIuMjUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIxIi8+CiAgPGNpcmNsZSBjeD0iODEuODAiIGN5PSI1MC4wMCIgcj0iMS44NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuNjgiLz4KICA8Y2lyY2xlIGN4PSI4OS43NSIgY3k9IjUwLjAwIiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9IjEwLjI1IiBjeT0iNTcuOTUiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iMTguMjAiIGN5PSI1Ny45NSIgcj0iMS44NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuNjgiLz4KICA8Y2lyY2xlIGN4PSIyNi4xNSIgY3k9IjU3Ljk1IiByPSIyLjI1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMSIvPgogIDxjaXJjbGUgY3g9IjczLjg1IiBjeT0iNTcuOTUiIHI9IjIuMjUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIxIi8+CiAgPGNpcmNsZSBjeD0iODEuODAiIGN5PSI1Ny45NSIgcj0iMS44NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuNjgiLz4KICA8Y2lyY2xlIGN4PSI4OS43NSIgY3k9IjU3Ljk1IiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9IjEwLjI1IiBjeT0iNjUuOTAiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iMTguMjAiIGN5PSI2NS45MCIgcj0iMS44NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuNjgiLz4KICA8Y2lyY2xlIGN4PSI0Mi4wNSIgY3k9IjY1LjkwIiByPSIyLjI1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMSIvPgogIDxjaXJjbGUgY3g9IjU3Ljk1IiBjeT0iNjUuOTAiIHI9IjIuMjUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIxIi8+CiAgPGNpcmNsZSBjeD0iODEuODAiIGN5PSI2NS45MCIgcj0iMS44NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuNjgiLz4KICA8Y2lyY2xlIGN4PSI4OS43NSIgY3k9IjY1LjkwIiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9IjEwLjI1IiBjeT0iNzMuODUiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iMTguMjAiIGN5PSI3My44NSIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSIyNi4xNSIgY3k9IjczLjg1IiByPSIxLjg1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC42OCIvPgogIDxjaXJjbGUgY3g9IjM0LjEwIiBjeT0iNzMuODUiIHI9IjIuMjUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIxIi8+CiAgPGNpcmNsZSBjeD0iNDIuMDUiIGN5PSI3My44NSIgcj0iMi4yNSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjEiLz4KICA8Y2lyY2xlIGN4PSI1Ny45NSIgY3k9IjczLjg1IiByPSIyLjI1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMSIvPgogIDxjaXJjbGUgY3g9IjY1LjkwIiBjeT0iNzMuODUiIHI9IjIuMjUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIxIi8+CiAgPGNpcmNsZSBjeD0iNzMuODUiIGN5PSI3My44NSIgcj0iMS44NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuNjgiLz4KICA8Y2lyY2xlIGN4PSI4MS44MCIgY3k9IjczLjg1IiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9Ijg5Ljc1IiBjeT0iNzMuODUiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iMTguMjAiIGN5PSI4MS44MCIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSIyNi4xNSIgY3k9IjgxLjgwIiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9IjM0LjEwIiBjeT0iODEuODAiIHI9IjEuODUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjY4Ii8+CiAgPGNpcmNsZSBjeD0iNDIuMDUiIGN5PSI4MS44MCIgcj0iMS44NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuNjgiLz4KICA8Y2lyY2xlIGN4PSI1MC4wMCIgY3k9IjgxLjgwIiByPSIxLjg1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC42OCIvPgogIDxjaXJjbGUgY3g9IjU3Ljk1IiBjeT0iODEuODAiIHI9IjEuODUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjY4Ii8+CiAgPGNpcmNsZSBjeD0iNjUuOTAiIGN5PSI4MS44MCIgcj0iMS44NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuNjgiLz4KICA8Y2lyY2xlIGN4PSI3My44NSIgY3k9IjgxLjgwIiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9IjgxLjgwIiBjeT0iODEuODAiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iMjYuMTUiIGN5PSI4OS43NSIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSIzNC4xMCIgY3k9Ijg5Ljc1IiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9IjQyLjA1IiBjeT0iODkuNzUiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iNTAuMDAiIGN5PSI4OS43NSIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KICA8Y2lyY2xlIGN4PSI1Ny45NSIgY3k9Ijg5Ljc1IiByPSIxLjQ1IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4zNCIvPgogIDxjaXJjbGUgY3g9IjY1LjkwIiBjeT0iODkuNzUiIHI9IjEuNDUiIGZpbGw9ImN1cnJlbnRDb2xvciIgZmlsbC1vcGFjaXR5PSIwLjM0Ii8+CiAgPGNpcmNsZSBjeD0iNzMuODUiIGN5PSI4OS43NSIgcj0iMS40NSIgZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLW9wYWNpdHk9IjAuMzQiLz4KPC9zdmc+Cg==",
  "yogurt": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSJub25lIiByb2xlPSJpbWciIGFyaWEtbGFiZWxsZWRieT0idGl0bGUgZGVzY3JpcHRpb24iPgogIDx0aXRsZSBpZD0idGl0bGUiPnlvZ3VydDwvdGl0bGU+CiAgPGRlc2MgaWQ9ImRlc2NyaXB0aW9uIj5BIGZsYXQtbWF0dGUgbWluZXJhbCB0ZWFsIHlvZ3VydCBjdXAgd2l0aCBhIHNvZnQgcmltIGFuZCBwZWVsZWQgc2FnZSBsaWQuPC9kZXNjPgogIDxwYXRoIGlkPSJwZWVsIiBkYXRhLXRva2VuPSJzYWdlLjQwMCIgZmlsbD0iIzhFQTI4NCIgZD0iTSAyMiAzMSBDIDIyIDI4LjUsIDI0IDI3LCAyNyAyNyBMIDU0IDI3IEMgNjEgMjcsIDY1IDIzLCA3MCAxNy41IEMgNzMuNSAxMy44LCA3OSAxNC41LCA4MSAxOC41IEMgODMgMjIuNSwgODAgMjguNSwgNzMgMzEgTCAyMiAzMSBaIi8+CiAgPHBhdGggaWQ9ImN1cCIgZGF0YS10b2tlbj0idGVhbC40MDAiIGZpbGw9IiM4MkFBQTUiIGQ9Ik0gMjEgMzggTCA3OSAzOCBMIDczIDc5IEMgNzIuMiA4NC4yLCA2OCA4OCwgNjIuNSA4OCBMIDM3LjUgODggQyAzMiA4OCwgMjcuOCA4NC4yLCAyNyA3OSBMIDIxIDM4IFoiLz4KICA8cGF0aCBpZD0icmltIiBkYXRhLXRva2VuPSJ0ZWFsLjEwMCIgZmlsbD0iI0UzRUNFQyIgZD0iTSAyMSAzMCBMIDc5IDMwIEMgODEuOCAzMCwgODQgMzIuMiwgODQgMzUgQyA4NCAzNy44LCA4MS44IDQwLCA3OSA0MCBMIDIxIDQwIEMgMTguMiA0MCwgMTYgMzcuOCwgMTYgMzUgQyAxNiAzMi4yLCAxOC4yIDMwLCAyMSAzMCBaIi8+Cjwvc3ZnPgo=",
  "meatball": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSJub25lIiByb2xlPSJpbWciIGFyaWEtbGFiZWxsZWRieT0idGl0bGUgZGVzY3JpcHRpb24iPgogIDx0aXRsZSBpZD0idGl0bGUiPm1lYXRiYWxsPC90aXRsZT4KICA8ZGVzYyBpZD0iZGVzY3JpcHRpb24iPkEgZmxhdC1tYXR0ZSBjb3JhbCBtZWF0YmFsbCB0b3BwZWQgd2l0aCBhIGNyaW1zb24gZ2xhemUgd2F2ZSBhbmQgc2FnZSBsZWFmLjwvZGVzYz4KICA8cGF0aCBpZD0iYm9keSIgZGF0YS10b2tlbj0idGVycmFjb3R0YS4zMDAiIGZpbGw9IiNENTg2NzMiIGQ9Ik0gNTAgMTggQyA2OSAxOCwgODQgMzEsIDg0IDUyIEMgODQgNzIsIDY5IDg2LCA1MCA4NiBDIDMxIDg2LCAxNiA3MiwgMTYgNTIgQyAxNiAzMSwgMzEgMTgsIDUwIDE4IFoiLz4KICA8cGF0aCBpZD0iZ2xhemUiIGRhdGEtdG9rZW49InRlcnJhY290dGEuNTAwIiBmaWxsPSIjQjY1NDQyIiBkPSJNIDIyIDM5IEMgMjggMjYsIDM4IDE4LCA1MCAxOCBDIDYyIDE4LCA3MiAyNiwgNzggMzkgQyA3MyA0My41LCA2NyA0NCwgNjIgNDAuNSBDIDU3IDM3LCA1MiAzOCwgNDggNDIgQyA0MyA0Ni41LCAzNiA0NiwgMzEgNDEuNSBDIDI3IDM4LCAyNCAzOCwgMjIgMzkgWiIvPgogIDxwYXRoIGlkPSJsZWFmIiBkYXRhLXRva2VuPSJzYWdlLjQwMCIgZmlsbD0iIzhFQTI4NCIgZD0iTSA1MyAyMyBDIDU2IDEzLCA2NiAxMCwgNzQgMTQgQyA3MSAyMywgNjIgMjcsIDUzIDIzIFoiLz4KPC9zdmc+Cg==",
  "sourdough": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSJub25lIiByb2xlPSJpbWciIGFyaWEtbGFiZWxsZWRieT0idGl0bGUgZGVzY3JpcHRpb24iPgogIDx0aXRsZSBpZD0idGl0bGUiPnNvdXJkb3VnaDwvdGl0bGU+CiAgPGRlc2MgaWQ9ImRlc2NyaXB0aW9uIj5BIGZsYXQtbWF0dGUgb2NocmUgc291cmRvdWdoIGJvdWxlIHdpdGggdHdvIGNsZWFuIGRpYWdvbmFsIHNjb3Jlcy48L2Rlc2M+CiAgPGRlZnM+CiAgICA8bWFzayBpZD0ic291cmRvdWdoLWN1dG91dHMiPgogICAgICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2ZmZiIvPgogICAgICA8cGF0aCBkPSJNIDM4IDMwIEwgNDUgMzAgTCAzNiA1MCBDIDM1IDUyLCAzMi41IDUyLjIsIDMxLjQgNTAuNiBDIDMwLjUgNDkuMywgMzAuOCA0Ny42LCAzMS42IDQ2IEwgMzggMzAgWiIgZmlsbD0iIzAwMCIvPgogICAgICA8cGF0aCBkPSJNIDU3IDMwIEwgNjQgMzAgTCA1NSA1MCBDIDU0IDUyLCA1MS41IDUyLjIsIDUwLjQgNTAuNiBDIDQ5LjUgNDkuMywgNDkuOCA0Ny42LCA1MC42IDQ2IEwgNTcgMzAgWiIgZmlsbD0iIzAwMCIvPgogICAgPC9tYXNrPgogIDwvZGVmcz4KICA8cGF0aCBpZD0iYm91bGUiIGRhdGEtdG9rZW49Im9jaHJlLjQwMCIgZmlsbD0iI0Q1Qjc3RSIgbWFzaz0idXJsKCNzb3VyZG91Z2gtY3V0b3V0cykiIGQ9Ik0gMTIgNjYgQyAxMiA0MCwgMjcgMjUsIDUwIDI1IEMgNzMgMjUsIDg4IDQwLCA4OCA2NiBDIDg4IDc2LCA4MSA4MiwgNzEgODIgTCAyOSA4MiBDIDE5IDgyLCAxMiA3NiwgMTIgNjYgWiIvPgo8L3N2Zz4K",
  "coffee": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSJub25lIiByb2xlPSJpbWciIGFyaWEtbGFiZWxsZWRieT0idGl0bGUgZGVzY3JpcHRpb24iPgogIDx0aXRsZSBpZD0idGl0bGUiPmNvZmZlZTwvdGl0bGU+CiAgPGRlc2MgaWQ9ImRlc2NyaXB0aW9uIj5BbiBhZGFwdGl2ZSBmbGF0LW1hdHRlIGNvZmZlZSBtdWcgd2l0aCBhbiBvY2hyZSBjb2xsYXIgYW5kIHJpc2luZyBzdGVhbS48L2Rlc2M+CiAgPHN0eWxlPjpyb290e2NvbG9yOiMxNDE0MTR9QG1lZGlhKHByZWZlcnMtY29sb3Itc2NoZW1lOmRhcmspezpyb290e2NvbG9yOiNGNEY0RjR9fTwvc3R5bGU+CiAgPHBhdGggaWQ9InN0ZWFtIiBkYXRhLXRva2VuPSJvY2hyZS40MDAiIGZpbGw9IiNENUI3N0UiIGQ9Ik0gNDQgMzEgQyA0MCAyNiwgNDAgMjEsIDQ0IDE2IEMgNDYuNSAxMywgNDYuNSAxMC41LCA0NC41IDggQyA0OS41IDEwLjUsIDUxLjUgMTUsIDQ4LjUgMjAgQyA0NiAyNCwgNDYgMjcuNSwgNDQgMzEgWiIvPgogIDxwYXRoIGlkPSJoYW5kbGUiIGRhdGEtdG9rZW49ImN1cnJlbnRDb2xvciIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iNy41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGQ9Ik0gNjkgNDQgTCA3NiA0NCBDIDgyLjUgNDQsIDg3IDQ4LjgsIDg3IDU1LjUgQyA4NyA2Mi4yLCA4Mi41IDY3LCA3NiA2NyBMIDY5IDY3Ii8+CiAgPHBhdGggaWQ9Im11ZyIgZGF0YS10b2tlbj0iY3VycmVudENvbG9yIiBmaWxsPSJjdXJyZW50Q29sb3IiIGQ9Ik0gMTggMzkgQyAxOCAzNy4zLCAxOS4zIDM2LCAyMSAzNiBMIDY4IDM2IEMgNjkuNyAzNiwgNzEgMzcuMywgNzEgMzkgTCA3MSA2NyBDIDcxIDc4LCA2MiA4NiwgNTEgODYgTCAzOCA4NiBDIDI3IDg2LCAxOCA3OCwgMTggNjcgWiIvPgogIDxwYXRoIGlkPSJjb2xsYXIiIGRhdGEtdG9rZW49Im9jaHJlLjQwMCIgZmlsbD0iI0Q1Qjc3RSIgZD0iTSAxOCA0NSBMIDcxIDQ1IEwgNzEgNTIgTCAxOCA1MiBaIi8+Cjwvc3ZnPgo="
};

// packages/web/src/identity/identity.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var OPENBOA_GEOMETRIC_BEADS = [
  [26.15, 10.25, 1.45, 0.34],
  [34.1, 10.25, 1.45, 0.34],
  [42.05, 10.25, 1.45, 0.34],
  [50, 10.25, 1.45, 0.34],
  [57.95, 10.25, 1.45, 0.34],
  [65.9, 10.25, 1.45, 0.34],
  [73.85, 10.25, 1.45, 0.34],
  [18.2, 18.2, 1.45, 0.34],
  [26.15, 18.2, 1.45, 0.34],
  [34.1, 18.2, 1.85, 0.68],
  [42.05, 18.2, 1.85, 0.68],
  [50, 18.2, 1.85, 0.68],
  [57.95, 18.2, 1.85, 0.68],
  [65.9, 18.2, 1.85, 0.68],
  [73.85, 18.2, 1.45, 0.34],
  [81.8, 18.2, 1.45, 0.34],
  [10.25, 26.15, 1.45, 0.34],
  [18.2, 26.15, 1.45, 0.34],
  [26.15, 26.15, 1.85, 0.68],
  [34.1, 26.15, 2.25, 1],
  [42.05, 26.15, 2.25, 1],
  [57.95, 26.15, 2.25, 1],
  [65.9, 26.15, 2.25, 1],
  [73.85, 26.15, 1.85, 0.68],
  [81.8, 26.15, 1.45, 0.34],
  [89.75, 26.15, 1.45, 0.34],
  [10.25, 34.1, 1.45, 0.34],
  [18.2, 34.1, 1.85, 0.68],
  [42.05, 34.1, 2.25, 1],
  [57.95, 34.1, 2.25, 1],
  [81.8, 34.1, 1.85, 0.68],
  [89.75, 34.1, 1.45, 0.34],
  [10.25, 42.05, 1.45, 0.34],
  [18.2, 42.05, 1.85, 0.68],
  [26.15, 42.05, 2.25, 1],
  [73.85, 42.05, 2.25, 1],
  [81.8, 42.05, 1.85, 0.68],
  [89.75, 42.05, 1.45, 0.34],
  [10.25, 50, 1.45, 0.34],
  [18.2, 50, 1.85, 0.68],
  [26.15, 50, 2.25, 1],
  [34.1, 50, 2.25, 1],
  [65.9, 50, 2.25, 1],
  [73.85, 50, 2.25, 1],
  [81.8, 50, 1.85, 0.68],
  [89.75, 50, 1.45, 0.34],
  [10.25, 57.95, 1.45, 0.34],
  [18.2, 57.95, 1.85, 0.68],
  [26.15, 57.95, 2.25, 1],
  [73.85, 57.95, 2.25, 1],
  [81.8, 57.95, 1.85, 0.68],
  [89.75, 57.95, 1.45, 0.34],
  [10.25, 65.9, 1.45, 0.34],
  [18.2, 65.9, 1.85, 0.68],
  [42.05, 65.9, 2.25, 1],
  [57.95, 65.9, 2.25, 1],
  [81.8, 65.9, 1.85, 0.68],
  [89.75, 65.9, 1.45, 0.34],
  [10.25, 73.85, 1.45, 0.34],
  [18.2, 73.85, 1.45, 0.34],
  [26.15, 73.85, 1.85, 0.68],
  [34.1, 73.85, 2.25, 1],
  [42.05, 73.85, 2.25, 1],
  [57.95, 73.85, 2.25, 1],
  [65.9, 73.85, 2.25, 1],
  [73.85, 73.85, 1.85, 0.68],
  [81.8, 73.85, 1.45, 0.34],
  [89.75, 73.85, 1.45, 0.34],
  [18.2, 81.8, 1.45, 0.34],
  [26.15, 81.8, 1.45, 0.34],
  [34.1, 81.8, 1.85, 0.68],
  [42.05, 81.8, 1.85, 0.68],
  [50, 81.8, 1.85, 0.68],
  [57.95, 81.8, 1.85, 0.68],
  [65.9, 81.8, 1.85, 0.68],
  [73.85, 81.8, 1.45, 0.34],
  [81.8, 81.8, 1.45, 0.34],
  [26.15, 89.75, 1.45, 0.34],
  [34.1, 89.75, 1.45, 0.34],
  [42.05, 89.75, 1.45, 0.34],
  [50, 89.75, 1.45, 0.34],
  [57.95, 89.75, 1.45, 0.34],
  [65.9, 89.75, 1.45, 0.34],
  [73.85, 89.75, 1.45, 0.34]
];
function OpenBoaMark({
  face = "organic",
  label,
  size = 32
}) {
  const maskId = useId();
  const decorative = label === "";
  if (face === "geometric") {
    return /* @__PURE__ */ jsx(
      "svg",
      {
        width: size,
        height: size,
        viewBox: "0 0 100 100",
        fill: "none",
        className: "yg-mark",
        role: decorative ? void 0 : "img",
        "aria-hidden": decorative || void 0,
        "aria-label": decorative ? void 0 : label ?? "OpenBoa",
        children: OPENBOA_GEOMETRIC_BEADS.map(([cx, cy, r, opacity]) => /* @__PURE__ */ jsx(
          "circle",
          {
            cx,
            cy,
            r,
            fill: "currentColor",
            fillOpacity: opacity
          },
          `${cx}-${cy}`
        ))
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 100 100",
      fill: "none",
      className: "yg-mark",
      role: decorative ? void 0 : "img",
      "aria-hidden": decorative || void 0,
      "aria-label": decorative ? void 0 : label ?? "OpenBoa",
      children: [
        /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("mask", { id: maskId, children: [
          /* @__PURE__ */ jsx("rect", { width: "100", height: "100", fill: "#fff" }),
          /* @__PURE__ */ jsx(
            "line",
            {
              x1: "50",
              y1: "50",
              x2: "50",
              y2: "21.2",
              stroke: "#000",
              strokeWidth: "10.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              x1: "50",
              y1: "50",
              x2: "73.59",
              y2: "33.48",
              stroke: "#000",
              strokeWidth: "10.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              x1: "50",
              y1: "50",
              x2: "73.59",
              y2: "66.52",
              stroke: "#000",
              strokeWidth: "10.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              x1: "50",
              y1: "50",
              x2: "50",
              y2: "78.8",
              stroke: "#000",
              strokeWidth: "10.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              x1: "50",
              y1: "50",
              x2: "26.41",
              y2: "66.52",
              stroke: "#000",
              strokeWidth: "10.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              x1: "50",
              y1: "50",
              x2: "26.41",
              y2: "33.48",
              stroke: "#000",
              strokeWidth: "10.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx("circle", { cx: "50", cy: "50", r: "5.09", fill: "#000" })
        ] }) }),
        /* @__PURE__ */ jsx(
          "rect",
          {
            x: "8",
            y: "8",
            width: "84",
            height: "84",
            rx: "22",
            fill: "var(--boa-color-orange-500)",
            mask: `url(#${maskId})`
          }
        )
      ]
    }
  );
}
function getAgentFamily() {
  return {
    forms: LIVING_CULTURE_FORMS,
    pigments: LIVING_CULTURE_PIGMENTS,
    combinations: LIVING_CULTURE_FORMS.flatMap(
      (form) => LIVING_CULTURE_PIGMENTS.map((pigment) => ({
        id: `${form}-${pigment}`,
        form,
        pigment
      }))
    )
  };
}
function ProjectMark({
  project,
  label,
  size = 32
}) {
  if (project === "openboa") {
    return /* @__PURE__ */ jsx(OpenBoaMark, { face: "organic", label: label ?? "openboa", size });
  }
  if (project === "openboaGeometric") {
    return /* @__PURE__ */ jsx(OpenBoaMark, { face: "geometric", label: label ?? "openboa", size });
  }
  if (project === "coffee") {
    const decorative = label === "";
    return /* @__PURE__ */ jsxs(
      "svg",
      {
        width: size,
        height: size,
        viewBox: "0 0 100 100",
        fill: "none",
        className: "yg-mark",
        role: decorative ? void 0 : "img",
        "aria-hidden": decorative || void 0,
        "aria-label": decorative ? void 0 : label ?? "coffee",
        children: [
          /* @__PURE__ */ jsx(
            "path",
            {
              d: "M 44 31 C 40 26, 40 21, 44 16 C 46.5 13, 46.5 10.5, 44.5 8 C 49.5 10.5, 51.5 15, 48.5 20 C 46 24, 46 27.5, 44 31 Z",
              fill: "var(--boa-color-ochre-400)"
            }
          ),
          /* @__PURE__ */ jsx(
            "path",
            {
              d: "M 69 44 L 76 44 C 82.5 44, 87 48.8, 87 55.5 C 87 62.2, 82.5 67, 76 67 L 69 67",
              stroke: "currentColor",
              strokeWidth: "7.5",
              strokeLinecap: "round",
              fill: "none"
            }
          ),
          /* @__PURE__ */ jsx(
            "path",
            {
              d: "M 18 39 C 18 37.3, 19.3 36, 21 36 L 68 36 C 69.7 36, 71 37.3, 71 39 L 71 67 C 71 78, 62 86, 51 86 L 38 86 C 27 86, 18 78, 18 67 Z",
              fill: "currentColor"
            }
          ),
          /* @__PURE__ */ jsx("rect", { x: "18", y: "45", width: "53", height: "7", fill: "var(--boa-color-ochre-400)" })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsx(
    "img",
    {
      width: size,
      height: size,
      className: "yg-mark",
      src: marks[project],
      alt: label ?? project,
      draggable: false
    }
  );
}
function parseCultureShorthand(input) {
  if (!input) return {};
  const normalized = input.trim().toLowerCase();
  const matchedForm = LIVING_CULTURE_FORMS.find((item) => item === normalized);
  if (matchedForm) return { form: matchedForm };
  const sep = normalized.indexOf("-");
  if (sep > 0) {
    const f = LIVING_CULTURE_FORMS.find((item) => item === normalized.slice(0, sep));
    const p = LIVING_CULTURE_PIGMENTS.find((item) => item === normalized.slice(sep + 1));
    if (f && p) return { form: f, pigment: p };
  }
  return {};
}
function AgentAvatar({
  agent,
  seed,
  form,
  pigment,
  color,
  state = "ready",
  animated = true,
  size = 48,
  trackCursor = false,
  externalGaze = null,
  label,
  className
}) {
  const parsed = parseCultureShorthand(agent);
  const resolvedState = state;
  return /* @__PURE__ */ jsx(
    LivingCultureAvatar,
    {
      seed: seed ?? agent ?? "culture-01",
      form: form ?? parsed.form,
      pigment: pigment ?? color ?? parsed.pigment,
      state: resolvedState,
      size,
      animated,
      trackCursor,
      externalGaze,
      label,
      className
    }
  );
}
function Activity({
  state,
  agent
}) {
  return /* @__PURE__ */ jsxs("span", { role: "status", className: "yg-activity", children: [
    state === "working" && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "yg-status-dot" }),
    agent,
    " ",
    {
      ready: "is ready.",
      working: "is working.",
      interrupted: "was interrupted.",
      done: "finished."
    }[state]
  ] });
}
function Message({
  speaker,
  children,
  avatar,
  time,
  dateTime,
  variant,
  actions
}) {
  return /* @__PURE__ */ jsxs("article", { className: "yg-message", "data-variant": variant, children: [
    /* @__PURE__ */ jsxs(Inline, { gap: 8, children: [
      avatar,
      /* @__PURE__ */ jsx("strong", { children: speaker }),
      time && /* @__PURE__ */ jsx("time", { className: "yg-meta", dateTime, children: time })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "yg-message-body", children: [
      variant ? /* @__PURE__ */ jsx("div", { className: "yg-message-content", children }) : children,
      actions && /* @__PURE__ */ jsx("div", { className: "yg-message-actions", children: actions })
    ] })
  ] });
}
function ReadingAnchor({
  onClick,
  children = words["action.jump-latest"]
}) {
  return /* @__PURE__ */ jsx("button", { type: "button", className: "yg-reading-anchor", onClick, children });
}
function Transcript({
  label,
  children,
  revision,
  readingAnchor = "always"
}) {
  const box = useRef(null);
  const follow = useRef(true);
  const lastRevision = useRef(revision);
  const [away, setAway] = useState(false);
  function trackScroll(el) {
    follow.current = el.scrollHeight - el.clientHeight - el.scrollTop < 8;
    if (readingAnchor === "when-away") setAway(!follow.current);
  }
  function latest() {
    const el = box.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
      follow.current = true;
      setAway(false);
    }
  }
  useLayoutEffect(() => {
    lastRevision.current = revision;
    const el = box.current;
    if (!follow.current || !el) return;
    el.scrollTop = el.scrollHeight;
    follow.current = true;
    setAway(false);
  }, [revision]);
  return /* @__PURE__ */ jsxs("div", { className: "yg-transcript", children: [
    /* @__PURE__ */ jsx(
      "section",
      {
        ref: box,
        className: "yg-scroll",
        tabIndex: 0,
        "aria-label": label,
        onScroll: (event) => trackScroll(event.currentTarget),
        children
      }
    ),
    (readingAnchor === "always" || away) && /* @__PURE__ */ jsx(
      ReadingAnchor,
      {
        onClick: () => {
          latest();
          if (readingAnchor === "when-away") box.current?.focus({ preventScroll: true });
        }
      }
    )
  ] });
}

export {
  OpenBoaMark,
  getAgentFamily,
  ProjectMark,
  AgentAvatar,
  Activity,
  Message,
  ReadingAnchor,
  Transcript
};
