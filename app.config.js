// The repo root is not the app. Running Expo here serves an empty project and Expo Go fails with
// 'Unable to resolve "../../App"'. Stop early with a clear message instead.
throw new Error(
  "\n\n  PersonalPocket: don't run Expo from the repo root.\n" +
    "  Use `npm start` here (it runs Expo inside frontend/), or `cd frontend && npx expo start`.\n",
);
