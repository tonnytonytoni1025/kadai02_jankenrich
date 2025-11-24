$(function() {
    const HANDS = ["rock", "scissors", "paper"];
    const HANDS_DISPLAY = {
        "rock": "✊グー",
        "scissors": "✌️チョキ",
        "paper": "🖐️パー"
    };
    
    // 後出しイベントの発生確率 (50%に設定)
    const CHEAT_EVENT_CHANCE = 0.9;

    let currentPlayerHand = ""; 

    // じゃんけんボタンの有効/無効を切り替える関数
    const enableJankenButtons = (enable) => {
        $(".janken-btn").prop('disabled', !enable);
    };

    // =======================================================
    // 初期化・リセット関数
    // =======================================================
    const resetDisplay = () => {
        // ⭐ 修正: ポップアップのオーバーレイ全体を非表示に戻す ⭐
        $("#popup-overlay").hide();

        // ポップアップをアニメーション初期状態に戻す (ふわっと出現させる準備)
        $("#cheat-prompt").css({
             'transform': 'scale(0.8)',
             'opacity': '0'
        });
        
        $("#result-message").removeClass("win lose draw").text("勝敗結果");
        $("#pc-hand").text("対戦相手の手: [?]");
        $("#player-hand").text("あなたの手: [?]");
        enableJankenButtons(true);
    };
    
    resetDisplay(); // 初期化実行

    // =======================================================
    // 3. 後出しイベントの表示 (ポップアップをふわっと出現させる)
    // =======================================================
    const showCheatPrompt = () => {
        $("#result-message").removeClass("win lose draw").text("あなたは負けました...");
        
        // ⭐ 修正: オーバーレイを表示 ⭐
        $("#popup-overlay").show(); 
        
        // 少し遅延させて、CSSの初期状態からアニメーションさせる
        setTimeout(() => {
             $("#cheat-prompt").css({
                 'transform': 'scale(1)', // 大きさを元に戻す
                 'opacity': '1'          // 透明度を戻す (ふわっと出現)
             });
        }, 50); 
    };
    
    // =======================================================
    // 6. 結果表示関数
    // =======================================================
    const displayResult = (result, pcHand, customMessage) => {
        const $resultMsg = $("#result-message");
        let msg = customMessage || "";

        if (result === "win") {
            msg = msg || "🎉 おめ～！勝ったよ！";
        } else if (result === "lose") {
            msg = msg || "残念！負け...諦めるな！";
        } else if (result === "draw") {
            msg = "引き分け！もう一度！";
        }
        
        $resultMsg.text(msg);
        $resultMsg.removeClass("win lose draw").addClass(result);
        
        // 引き分け以外の場合のみ、3秒後にリセット（今回は3秒に統一）
        const resetTime = (result === "draw") ? 0 : 3000;
        
        if (resetTime > 0) {
             setTimeout(resetDisplay, resetTime);
        } else {
             enableJankenButtons(true);
        }
    };


    // =======================================================
    // 1. じゃんけんボタンが押されたときの処理
    // =======================================================
    $(".janken-btn").on("click", function() {
        enableJankenButtons(false); 
        // ポップアップロジックに変更したため、これは不要
        // $("#cheat-prompt").hide(); 

        currentPlayerHand = $(this).data("hand");
        const pcIndex = Math.floor(Math.random() * HANDS.length);
        const pcHand = HANDS[pcIndex];

        $("#player-hand").text(`あなたの手: ${HANDS_DISPLAY[currentPlayerHand]}`);
        $("#pc-hand").text(`PCの手: ${HANDS_DISPLAY[pcHand]}`);

        // 勝敗判定
        let result = "";
        
        if (currentPlayerHand === pcHand) {
            result = "draw";
        } else if (
            (currentPlayerHand === "rock" && pcHand === "scissors") ||
            (currentPlayerHand === "scissors" && pcHand === "paper") ||
            (currentPlayerHand === "paper" && pcHand === "rock")
        ) {
            result = "win";
        } else {
            result = "lose"; // 負けの場合
        }

        // =======================================================
        // 2. 負けた場合の処理（後出しイベントの判定）
        // =======================================================
        if (result === "lose") {
            const r = Math.random();
            if (r < CHEAT_EVENT_CHANCE) {
                // 後出しイベント発生！
                showCheatPrompt();
                return; // ここで処理を中断
            }
        }
        
        // 負けなかった場合、またはイベント不発生の場合は結果を表示
        displayResult(result, pcHand);
        
    });


    // =======================================================
    // 4. 後出しYESボタンが押されたときの処理
    // =======================================================
    $("#cheat-yes").on("click", function() {
        // ⭐ 修正: オーバーレイ全体を非表示にする ⭐
        $("#popup-overlay").hide(); 
        
        // プレイヤーの勝ち確定！
        const winMessage = "試合に勝って、勝負に負けた";
        displayResult("win", "", winMessage); 
    });

    // =======================================================
    // 5. 後出しNOボタンが押されたときの処理
    // =======================================================
    $("#cheat-no").on("click", function() {
        // ⭐ 修正: オーバーレイ全体を非表示にする ⭐
        $("#popup-overlay").hide(); 
        
        // 負けが確定
        const loseMessage = "試合に負けて、勝負に勝った";
        displayResult("lose", "", loseMessage);
    });

});