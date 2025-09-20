import React, { useState, useEffect } from "react";
import {
  Trophy,
  Clock,
  Move,
  Star,
  Play,
  RotateCcw,
  Home,
  History,
  Timer,
  Target,
  Award,
  Sparkles,
} from "lucide-react";

const PuzzleApp = () => {
  const [currentView, setCurrentView] = useState("dashboard");
  const [gameStats, setGameStats] = useState({
    gamesPlayed: 0,
    bestTime: null,
    bestMoves: null,
    totalScore: 0,
    achievements: [],
  });

  // Load stats from localStorage on mount
  useEffect(() => {
    const savedStats = localStorage.getItem("puzzleGameStats");
    if (savedStats) {
      setGameStats(JSON.parse(savedStats));
    }
  }, []);

  // Save stats to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("puzzleGameStats", JSON.stringify(gameStats));
  }, [gameStats]);

  const renderCurrentView = () => {
    switch (currentView) {
      case "dashboard":
        return (
          <Dashboard
            gameStats={gameStats}
            onNavigate={setCurrentView}
            onStartGame={setCurrentView}
          />
        );
      case "game-3x3":
        return (
          <PuzzleGame
            size={3}
            onBack={() => setCurrentView("dashboard")}
            onGameComplete={handleGameComplete}
          />
        );
      case "game-4x4":
        return (
          <PuzzleGame
            size={4}
            onBack={() => setCurrentView("dashboard")}
            onGameComplete={handleGameComplete}
          />
        );
      case "game-5x5":
        return (
          <PuzzleGame
            size={5}
            onBack={() => setCurrentView("dashboard")}
            onGameComplete={handleGameComplete}
          />
        );
      case "history":
        return <GameHistory onBack={() => setCurrentView("dashboard")} />;
      default:
        return (
          <Dashboard
            gameStats={gameStats}
            onNavigate={setCurrentView}
            onStartGame={setCurrentView}
          />
        );
    }
  };

  const handleGameComplete = (gameData) => {
    // Save game to history
    const gameHistory = JSON.parse(
      localStorage.getItem("puzzleGameHistory") || "[]"
    );
    const newGame = {
      id: Date.now(),
      date: new Date().toISOString().split("T")[0],
      time: gameData.time,
      moves: gameData.moves,
      score: gameData.score,
      size: gameData.size + "x" + gameData.size,
      hintsUsed: gameData.hintsUsed || 0,
    };
    gameHistory.unshift(newGame);
    localStorage.setItem(
      "puzzleGameHistory",
      JSON.stringify(gameHistory.slice(0, 50))
    );

    // Update stats
    setGameStats((prev) => ({
      ...prev,
      gamesPlayed: prev.gamesPlayed + 1,
      bestTime:
        !prev.bestTime || gameData.time < prev.bestTime
          ? gameData.time
          : prev.bestTime,
      bestMoves:
        !prev.bestMoves || gameData.moves < prev.bestMoves
          ? gameData.moves
          : prev.bestMoves,
      totalScore: prev.totalScore + gameData.score,
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {renderCurrentView()}
    </div>
  );
};

const Dashboard = ({ gameStats, onNavigate, onStartGame }) => {
  const getTotalHintsUsed = () => {
    const gameHistory = JSON.parse(
      localStorage.getItem("puzzleGameHistory") || "[]"
    );
    return gameHistory.reduce(
      (total, game) => total + (game.hintsUsed || 0),
      0
    );
  };

  const formatTime = (seconds) => {
    if (!seconds) return "--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins + ":" + secs.toString().padStart(2, "0");
  };

  return (
    <div className="min-h-screen p-4">
      <Header onNavigate={onNavigate} />

      <div className="max-w-6xl mx-auto mt-6">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              Puzzle Master
            </span>
          </h1>
          <p className="text-lg text-gray-300 mb-6">
            Challenge your mind with sliding number puzzles
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <StatCard
            icon={<Trophy className="w-5 h-5" />}
            title="Games Played"
            value={gameStats.gamesPlayed}
          />
          <StatCard
            icon={<Clock className="w-5 h-5" />}
            title="Best Time"
            value={formatTime(gameStats.bestTime)}
          />
          <StatCard
            icon={<Move className="w-5 h-5" />}
            title="Best Moves"
            value={gameStats.bestMoves || "--"}
          />
          <StatCard
            icon={<Star className="w-5 h-5" />}
            title="Total Score"
            value={gameStats.totalScore.toLocaleString()}
          />
          <StatCard
            icon={<span className="text-sm">💡</span>}
            title="Hints Used"
            value={getTotalHintsUsed()}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <GameModeCard
            title="3×3 Classic"
            subtitle="Perfect for beginners and quick brain warm-ups"
            difficulty="Easy"
            icon="🎯"
            onClick={() => onStartGame("game-3x3")}
          />

          <GameModeCard
            title="4×4 Challenge"
            subtitle="Test your skills with increased complexity"
            difficulty="Medium"
            icon="🔥"
            onClick={() => onStartGame("game-4x4")}
          />

          <GameModeCard
            title="5×5 Expert"
            subtitle="For puzzle masters seeking the ultimate challenge"
            difficulty="Hard"
            icon="👑"
            onClick={() => onStartGame("game-5x5")}
          />
        </div>
      </div>
    </div>
  );
};

const Header = ({ onNavigate }) => {
  return (
    <header className="bg-black/20 backdrop-blur-md rounded-2xl p-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-white">Puzzle Master</span>
        </div>

        <nav className="flex items-center space-x-6">
          <button
            onClick={() => onNavigate("dashboard")}
            className="text-white hover:text-yellow-400 transition-colors flex items-center space-x-2"
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </button>

          <button
            onClick={() => onNavigate("history")}
            className="text-white hover:text-yellow-400 transition-colors flex items-center space-x-2"
          >
            <History className="w-5 h-5" />
            <span>History</span>
          </button>
        </nav>
      </div>
    </header>
  );
};

const StatCard = ({ icon, title, value, className = "" }) => {
  return (
    <div
      className={`bg-white/10 backdrop-blur-md rounded-lg md:rounded-xl p-3 md:p-4 text-center ${className}`}
    >
      <div className="text-yellow-400 mb-1 md:mb-2 flex justify-center">
        {icon}
      </div>
      <h3 className="text-gray-300 text-xs font-medium mb-1">{title}</h3>
      <p className="text-white text-sm md:text-lg font-bold">{value}</p>
    </div>
  );
};

const GameModeCard = ({ title, subtitle, difficulty, icon, onClick }) => {
  const difficultyConfig = {
    Easy: {
      colors: "from-green-400 to-emerald-500",
      bgGradient: "from-green-50 to-emerald-50",
      textColor: "text-green-700",
      borderColor: "border-green-200",
      hoverShadow: "hover:shadow-green-500/25",
    },
    Medium: {
      colors: "from-yellow-400 to-orange-500",
      bgGradient: "from-yellow-50 to-orange-50",
      textColor: "text-orange-700",
      borderColor: "border-orange-200",
      hoverShadow: "hover:shadow-orange-500/25",
    },
    Hard: {
      colors: "from-red-400 to-pink-500",
      bgGradient: "from-red-50 to-pink-50",
      textColor: "text-red-700",
      borderColor: "border-red-200",
      hoverShadow: "hover:shadow-red-500/25",
    },
  };

  const config = difficultyConfig[difficulty];

  return (
    <div
      className="group relative bg-white/15 backdrop-blur-xl rounded-2xl p-6 hover:bg-white/25 transition-all duration-500 cursor-pointer border border-white/20 hover:border-white/40 hover:shadow-2xl hover:-translate-y-2 overflow-hidden"
      onClick={onClick}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-white to-transparent rounded-full -translate-x-16 -translate-y-16"></div>
        <div className="absolute bottom-0 right-0 w-24 h-24 bg-gradient-to-tl from-white to-transparent rounded-full translate-x-12 translate-y-12"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center">
        {/* Icon Section */}
        <div className="relative mb-4">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-white/20 to-white/10 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 border border-white/30">
            <span className="text-3xl filter drop-shadow-lg">{icon}</span>
          </div>
          <div
            className={
              "absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r " +
              config.colors +
              " rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            }
          >
            <Play className="w-3 h-3 text-white" />
          </div>
        </div>

        {/* Title & Subtitle */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-white mb-1 group-hover:text-yellow-200 transition-colors duration-300">
            {title}
          </h3>
          <p className="text-gray-300 text-sm leading-relaxed">{subtitle}</p>
        </div>

        {/* Difficulty Badge */}
        <div className="mb-6">
          <div
            className={
              "inline-flex items-center px-4 py-2 rounded-full text-white text-sm font-semibold bg-gradient-to-r " +
              config.colors +
              " shadow-lg group-hover:shadow-xl transition-all duration-300"
            }
          >
            <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
            {difficulty}
          </div>
        </div>

        {/* Features List */}
        <div className="mb-6 space-y-2">
          <div className="flex items-center justify-center text-gray-300 text-xs group-hover:text-white transition-colors duration-300">
            <div className="w-1.5 h-1.5 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full mr-2"></div>
            {difficulty === "Easy" && "Quick 5-10 min games"}
            {difficulty === "Medium" && "Moderate 10-20 min challenge"}
            {difficulty === "Hard" && "Expert 20+ min puzzles"}
          </div>
          <div className="flex items-center justify-center text-gray-300 text-xs group-hover:text-white transition-colors duration-300">
            <div className="w-1.5 h-1.5 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full mr-2"></div>
            Hint system included
          </div>
        </div>

        {/* Play Button */}
        <button className="w-full py-3.5 rounded-xl font-semibold text-base transition-all duration-300 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 text-white hover:from-purple-600 hover:via-pink-600 hover:to-purple-700 shadow-lg hover:shadow-xl hover:shadow-purple-500/25 transform hover:scale-105 active:scale-95 flex items-center justify-center space-x-2 border border-purple-400/30">
          <Play className="w-4 h-4" />
          <span>Start Playing</span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        </button>

        {/* Stats Preview */}
        <div className="mt-4 flex justify-center space-x-4 text-xs text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
          <div className="flex items-center">
            <Trophy className="w-3 h-3 mr-1" />
            <span>Track Progress</span>
          </div>
          <div className="flex items-center">
            <Star className="w-3 h-3 mr-1" />
            <span>Earn Points</span>
          </div>
        </div>
      </div>

      {/* Hover Glow Effect */}
      <div
        className={
          "absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-r " +
          config.colors
        }
      ></div>
    </div>
  );
};

const PuzzleGame = ({ size, onBack, onGameComplete }) => {
  const [board, setBoard] = useState([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showWinAnimation, setShowWinAnimation] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintTile, setHintTile] = useState(null);
  const [showHintAnimation, setShowHintAnimation] = useState(false);
  const [hintMessage, setHintMessage] = useState("");
  const [showHintMessage, setShowHintMessage] = useState(false);

  // Gen Z color palette for tiles
  const tileColors = [
    "bg-gradient-to-br from-pink-400 to-pink-600",
    "bg-gradient-to-br from-purple-400 to-purple-600",
    "bg-gradient-to-br from-blue-400 to-blue-600",
    "bg-gradient-to-br from-green-400 to-green-600",
    "bg-gradient-to-br from-yellow-400 to-yellow-600",
    "bg-gradient-to-br from-red-400 to-red-600",
    "bg-gradient-to-br from-indigo-400 to-indigo-600",
    "bg-gradient-to-br from-cyan-400 to-cyan-600",
    "bg-gradient-to-br from-orange-400 to-orange-600",
    "bg-gradient-to-br from-teal-400 to-teal-600",
    "bg-gradient-to-br from-lime-400 to-lime-600",
    "bg-gradient-to-br from-emerald-400 to-emerald-600",
    "bg-gradient-to-br from-sky-400 to-sky-600",
    "bg-gradient-to-br from-violet-400 to-violet-600",
    "bg-gradient-to-br from-fuchsia-400 to-fuchsia-600",
    "bg-gradient-to-br from-rose-400 to-rose-600",
    "bg-gradient-to-br from-amber-400 to-amber-600",
    "bg-gradient-to-br from-slate-400 to-slate-600",
    "bg-gradient-to-br from-gray-400 to-gray-600",
    "bg-gradient-to-br from-zinc-400 to-zinc-600",
    "bg-gradient-to-br from-neutral-400 to-neutral-600",
    "bg-gradient-to-br from-stone-400 to-stone-600",
    "bg-gradient-to-br from-red-500 to-pink-500",
    "bg-gradient-to-br from-blue-500 to-purple-500",
    "bg-gradient-to-br from-green-500 to-teal-500",
  ];

  // Initialize puzzle
  useEffect(() => {
    newGame();
  }, [size]);

  // Timer
  useEffect(() => {
    let interval;
    if (isPlaying && !isComplete) {
      interval = setInterval(() => {
        setTime((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isComplete]);

  const newGame = () => {
    const numbers = [];
    for (let i = 1; i < size * size; i++) {
      numbers.push(i);
    }
    numbers.push(0); // 0 represents empty space

    // Shuffle
    for (let i = numbers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }

    setBoard(numbers);
    setMoves(0);
    setTime(0);
    setIsComplete(false);
    setIsPlaying(true);
    setShowWinAnimation(false);
    setHintsUsed(0);
    setHintTile(null);
    setShowHintAnimation(false);
    setHintMessage("");
    setShowHintMessage(false);
  };

  const getPosition = (index) => {
    return {
      row: Math.floor(index / size),
      col: index % size,
    };
  };

  const canMove = (index) => {
    const emptyIndex = board.indexOf(0);
    const tilePos = getPosition(index);
    const emptyPos = getPosition(emptyIndex);

    const rowDiff = Math.abs(tilePos.row - emptyPos.row);
    const colDiff = Math.abs(tilePos.col - emptyPos.col);

    return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
  };

  const getDirectionFromEmpty = (tileIndex) => {
    const emptyIndex = board.indexOf(0);
    const tilePos = getPosition(tileIndex);
    const emptyPos = getPosition(emptyIndex);

    if (tilePos.row === emptyPos.row) {
      return tilePos.col > emptyPos.col ? "left" : "right";
    } else {
      return tilePos.row > emptyPos.row ? "up" : "down";
    }
  };

  const useHint = () => {
    if (hintsUsed >= 3 || isComplete) return;

    // Find the first tile that can move and is in wrong position
    const movableTiles = [];

    board.forEach((number, index) => {
      if (number !== 0 && canMove(index)) {
        // Check if tile is in wrong position
        const correctPosition = number - 1;
        if (index !== correctPosition) {
          movableTiles.push(index);
        }
      }
    });

    if (movableTiles.length > 0) {
      const hintIndex = movableTiles[0];
      const tileNumber = board[hintIndex];
      const direction = getDirectionFromEmpty(hintIndex);
      const correctPos = tileNumber;
      const currentRow = Math.floor(hintIndex / size) + 1;
      const currentCol = (hintIndex % size) + 1;
      const correctRow = Math.floor((correctPos - 1) / size) + 1;
      const correctCol = ((correctPos - 1) % size) + 1;

      setHintTile(hintIndex);
      setShowHintAnimation(true);
      setHintMessage(
        "💡 Move tile " +
          tileNumber +
          " " +
          direction +
          "! It belongs in row " +
          correctRow +
          ", column " +
          correctCol +
          " (currently in row " +
          currentRow +
          ", column " +
          currentCol +
          ")"
      );
      setShowHintMessage(true);
      setHintsUsed((prev) => prev + 1);

      // Save hint usage to localStorage
      const hintStats = JSON.parse(
        localStorage.getItem("puzzleHintStats") || "{}"
      );
      const today = new Date().toISOString().split("T")[0];
      hintStats[today] = (hintStats[today] || 0) + 1;
      localStorage.setItem("puzzleHintStats", JSON.stringify(hintStats));

      // Clear hint after 5 seconds
      setTimeout(() => {
        setHintTile(null);
        setShowHintAnimation(false);
        setHintMessage("");
        setShowHintMessage(false);
      }, 5000);
    } else {
      // If no obvious wrong tiles can move, suggest any movable tile
      const anyMovableTiles = [];
      board.forEach((number, index) => {
        if (number !== 0 && canMove(index)) {
          anyMovableTiles.push(index);
        }
      });

      if (anyMovableTiles.length > 0) {
        const hintIndex = anyMovableTiles[0];
        const tileNumber = board[hintIndex];
        const direction = getDirectionFromEmpty(hintIndex);

        setHintTile(hintIndex);
        setShowHintAnimation(true);
        setHintMessage(
          "💡 Try moving tile " +
            tileNumber +
            " " +
            direction +
            " to create new possibilities!"
        );
        setShowHintMessage(true);
        setHintsUsed((prev) => prev + 1);

        // Save hint usage to localStorage
        const hintStats = JSON.parse(
          localStorage.getItem("puzzleHintStats") || "{}"
        );
        const today = new Date().toISOString().split("T")[0];
        hintStats[today] = (hintStats[today] || 0) + 1;
        localStorage.setItem("puzzleHintStats", JSON.stringify(hintStats));

        // Clear hint after 5 seconds
        setTimeout(() => {
          setHintTile(null);
          setShowHintAnimation(false);
          setHintMessage("");
          setShowHintMessage(false);
        }, 5000);
      }
    }
  };

  const moveTile = (index) => {
    if (!canMove(index) || isComplete) return;

    const newBoard = [...board];
    const emptyIndex = board.indexOf(0);

    [newBoard[index], newBoard[emptyIndex]] = [
      newBoard[emptyIndex],
      newBoard[index],
    ];

    setBoard(newBoard);
    setMoves((m) => m + 1);

    // Check if puzzle is solved
    const isSolved = newBoard.every((num, idx) => {
      if (idx === size * size - 1) return num === 0;
      return num === idx + 1;
    });

    if (isSolved) {
      setIsComplete(true);
      setIsPlaying(false);
      setShowWinAnimation(true);
      const score = Math.max(1000 - moves * 10 - time - hintsUsed * 50, 100);

      // Delay to show animation before callback
      setTimeout(() => {
        onGameComplete({ moves, time, score, size, hintsUsed });
      }, 1000);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins + ":" + secs.toString().padStart(2, "0");
  };

  const getTileColor = (number) => {
    if (number === 0) return "";
    return tileColors[(number - 1) % tileColors.length];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 p-4 relative overflow-hidden">
      {/* Win Animation */}
      {showWinAnimation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="animate-pulse">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-4 h-4 bg-yellow-400 rounded-full animate-bounce"
                style={{
                  left: Math.random() * 100 + "%",
                  top: Math.random() * 100 + "%",
                  animationDelay: Math.random() * 2 + "s",
                  animationDuration: 1 + Math.random() + "s",
                }}
              />
            ))}
          </div>
          <div className="text-6xl animate-spin">🎉</div>
        </div>
      )}

      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 mb-6">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="text-white hover:text-yellow-400 transition-colors flex items-center space-x-2"
            >
              <Home className="w-5 h-5" />
              <span>Back</span>
            </button>

            <h1 className="text-xl font-bold text-white">
              {size}×{size} Puzzle
            </h1>

            <button
              onClick={newGame}
              className="text-white hover:text-yellow-400 transition-colors flex items-center space-x-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>New</span>
            </button>
          </div>
        </div>

        {/* Game Info */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-white">
                {formatTime(time)}
              </div>
              <div className="text-sm text-gray-300">Time</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{moves}</div>
              <div className="text-sm text-gray-300">Moves</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">
                {3 - hintsUsed}
              </div>
              <div className="text-sm text-gray-300">Hints Left</div>
            </div>
          </div>

          {/* Hint Button */}
          <div className="mt-4 text-center">
            <button
              onClick={useHint}
              disabled={hintsUsed >= 3 || isComplete}
              className={
                "px-6 py-2 rounded-xl font-bold transition-all " +
                (hintsUsed >= 3 || isComplete
                  ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-yellow-400 to-orange-500 text-white hover:shadow-lg hover:scale-105")
              }
            >
              💡 Get Hint ({3 - hintsUsed} left)
            </button>
          </div>

          {/* Hint Message */}
          {showHintMessage && (
            <div className="mt-4 p-4 bg-yellow-400/20 border border-yellow-400/50 rounded-xl">
              <p className="text-yellow-100 text-center font-medium animate-pulse">
                {hintMessage}
              </p>
            </div>
          )}
        </div>

        {/* Game Board */}
        <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 mb-6">
          <div
            className="grid gap-2 mx-auto"
            style={{
              gridTemplateColumns: "repeat(" + size + ", 1fr)",
              maxWidth: size === 3 ? "280px" : size === 4 ? "320px" : "360px",
            }}
          >
            {board.map((number, index) => (
              <button
                key={index}
                onClick={() => moveTile(index)}
                disabled={number === 0}
                className={
                  "aspect-square rounded-xl font-bold text-white flex items-center justify-center transition-all duration-300 transform " +
                  (number === 0
                    ? "bg-transparent"
                    : getTileColor(number) +
                      " shadow-md hover:scale-105 hover:shadow-lg active:scale-95 hover:rotate-1") +
                  " " +
                  (canMove(index) && number !== 0
                    ? "cursor-pointer animate-pulse"
                    : "") +
                  " " +
                  (hintTile === index
                    ? "ring-4 ring-yellow-400 ring-opacity-75 animate-bounce shadow-yellow-400/50"
                    : "") +
                  " " +
                  (size === 3
                    ? "text-xl"
                    : size === 4
                    ? "text-lg"
                    : "text-base")
                }
                style={{
                  boxShadow:
                    number !== 0 ? "0 4px 15px rgba(0,0,0,0.2)" : "none",
                }}
              >
                {number || ""}
              </button>
            ))}
          </div>
        </div>

        {/* Completion Message */}
        {isComplete && (
          <div className="bg-gradient-to-r from-green-400 via-emerald-500 to-teal-500 rounded-2xl p-6 text-center animate-bounce shadow-2xl">
            <div className="flex justify-center mb-3">
              <Sparkles className="w-12 h-12 text-white animate-spin" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-3 animate-pulse">
              🎉 AMAZING! 🎉
            </h2>
            <div className="text-white/90 space-y-1">
              <p className="text-lg">Time: {formatTime(time)}</p>
              <p className="text-lg">Moves: {moves}</p>
              <p className="text-lg">Hints Used: {hintsUsed}/3</p>
              <p className="text-xl font-bold">
                Score:{" "}
                {Math.max(1000 - moves * 10 - time - hintsUsed * 50, 100)}{" "}
                points
              </p>
            </div>
            <button
              onClick={newGame}
              className="mt-4 bg-white text-green-600 px-8 py-3 rounded-xl font-bold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
            >
              🚀 Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const GameHistory = ({ onBack }) => {
  const [gameHistory, setGameHistory] = useState([]);

  useEffect(() => {
    const history = JSON.parse(
      localStorage.getItem("puzzleGameHistory") || "[]"
    );
    setGameHistory(history);
  }, []);

  const clearHistory = () => {
    localStorage.removeItem("puzzleGameHistory");
    setGameHistory([]);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins + ":" + secs.toString().padStart(2, "0");
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-black/20 backdrop-blur-md rounded-2xl p-6 mb-8">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="text-white hover:text-yellow-400 transition-colors flex items-center space-x-2"
            >
              <Home className="w-5 h-5" />
              <span>Back to Dashboard</span>
            </button>
            <h1 className="text-3xl font-bold text-white">Game History</h1>
            {gameHistory.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-red-400 hover:text-red-300 transition-colors text-sm"
              >
                Clear History
              </button>
            )}
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6">
          {gameHistory.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl text-white mb-2">No games played yet</h3>
              <p className="text-gray-300">
                Start playing to see your game history here!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {gameHistory.map((game, index) => (
                <div
                  key={game.id}
                  className="bg-white/10 rounded-xl p-4 flex items-center justify-between hover:bg-white/20 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold">
                        {game.size} Puzzle
                      </h3>
                      <p className="text-gray-300 text-sm">{game.date}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-8 text-center">
                    <div>
                      <p className="text-white font-bold">
                        {formatTime(game.time)}
                      </p>
                      <p className="text-gray-300 text-xs">Time</p>
                    </div>
                    <div>
                      <p className="text-white font-bold">{game.moves}</p>
                      <p className="text-gray-300 text-xs">Moves</p>
                    </div>
                    <div>
                      <p className="text-blue-400 font-bold">
                        {game.hintsUsed || 0}
                      </p>
                      <p className="text-gray-300 text-xs">Hints</p>
                    </div>
                    <div>
                      <p className="text-yellow-400 font-bold">{game.score}</p>
                      <p className="text-gray-300 text-xs">Score</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PuzzleApp;
