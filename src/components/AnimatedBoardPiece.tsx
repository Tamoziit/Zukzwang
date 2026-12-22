import { PIECE_IMAGES } from "@/constants/pieces";
import { AnimatedPieceMove } from "@/types";
import { Image } from "expo-image";
import Animated, { SharedValue, useAnimatedStyle } from "react-native-reanimated";

type AnimatedBoardPieceProps = {
  piece: AnimatedPieceMove;
  progress: SharedValue<number>;
  sq: number;
  rotatePieces: boolean;
};

const AnimatedBoardPiece = ({
  piece,
  progress,
  sq,
  rotatePieces,
}: AnimatedBoardPieceProps) => {
  const animatedStyle = useAnimatedStyle(() => {
    const x = piece.fromX + (piece.toX - piece.fromX) * progress.value;
    const y = piece.fromY + (piece.toY - piece.fromY) * progress.value;

    return {
      position: "absolute",
      left: 0,
      top: 0,
      width: sq,
      height: sq,
      alignItems: "center",
      justifyContent: "center",
      transform: [{ translateX: x }, { translateY: y }],
    };
  }, [piece, sq, progress]);

  return (
    <Animated.View pointerEvents="none" style={animatedStyle}>
      <Image
        source={PIECE_IMAGES[piece.pieceKey]}
        transition={0}
        style={{
          width: sq * 0.9,
          height: sq * 0.9,
          transform: [{ rotate: rotatePieces ? "180deg" : "0deg" }],
        }}
        contentFit="contain"
      />
    </Animated.View>
  );
};

export default AnimatedBoardPiece;
