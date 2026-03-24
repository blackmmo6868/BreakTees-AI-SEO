
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { SEOOutput } from "../types";

export const generateSEODescription = async (
  imageB64: string | null,
  rawTitle: string,
  keywords: string,
  csvData?: string,
  optimizedTitle?: string
): Promise<SEOOutput> => {
  // Khởi tạo instance mới cho mỗi lần gọi để đảm bảo sử dụng API Key cập nhật nhất
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Tối ưu hóa CSV để tránh lãng phí token và làm chậm response
  const optimizedCsv = csvData ? csvData.split('\n').slice(0, 20).join('\n') : "";

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      trademarkRisk: {
        type: Type.OBJECT,
        properties: { status: { type: Type.STRING }, message: { type: Type.STRING } },
        required: ["status", "message"]
      },
      focusKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
      suggestedSlug: { type: Type.STRING },
      title: { type: Type.STRING },
      shortDescription: { type: Type.STRING },
      longDescriptionHtml: { type: Type.STRING },
      facebookPost: { type: Type.STRING },
      woocommerceTags: { type: Type.STRING },
      socialHashtags: {
        type: Type.OBJECT,
        properties: { facebook: { type: Type.STRING }, instagram: { type: Type.STRING }, pinterest: { type: Type.STRING }, tiktok: { type: Type.STRING } },
        required: ["facebook", "instagram", "pinterest", "tiktok"]
      }
    },
    required: ["trademarkRisk", "focusKeywords", "suggestedSlug", "title", "shortDescription", "longDescriptionHtml", "facebookPost", "woocommerceTags", "socialHashtags"]
  };

  const systemInstruction = `
    Bạn là chuyên gia Content Marketing & SEO POD cao cấp cho BreakTees. Nhiệm vụ của bạn là tạo nội dung đạt điểm tuyệt đối 10/10.

    1. CHIẾN THUẬT ĐỒNG NHẤT SẢN PHẨM & FOCUS KEYWORDS:
       - Xác định đúng loại sản phẩm (Sweatshirt, Hoodie, T-shirt, v.v.).
       - Keywords và Tags phải đồng nhất với loại sản phẩm này. KHÔNG trộn lẫn (vd: không dùng Hoodie cho Sweatshirt).
       - FOCUS KEYWORDS (Rank Math Optimized):
         + BẮT BUỘC: Nếu người dùng có nhập "Manual Keywords", bạn PHẢI sử dụng chính xác từ khóa đầu tiên làm MAIN KEYWORD.
         + Phân loại 4-5 focus keywords theo cấu trúc chuẩn SEO sau:
           1. MAIN KEYWORD: Từ khóa chính (Exact match). Đây là từ khóa Rank Math chấm điểm.
           2. EXACT EXPANSION: Biến thể gần (Main Keyword + Product Type, vd: [Main Keyword] shirt).
           3. BUYER KEYWORD: Từ khóa chuyển đổi ngắn (vd: gender reveal shirt, funny dad tee).
           4. LONG-TAIL KEYWORD: Từ khóa ngách dài (vd: gender reveal shirt for mom).
         + BẮT BUỘC: Các từ khóa này PHẢI được trích xuất trực tiếp từ Tiêu đề (SEO Title) và Nội dung mô tả dài (Long Description) mà bạn tạo ra.
         + Không tự bịa ra các từ khóa không xuất hiện trong bài viết.

    2. META DESCRIPTION (RankMath Snippet - QUAN TRỌNG):
       - 'shortDescription': Độ dài BẮT BUỘC từ 120-160 ký tự (Rank Math chuẩn).
       - YÊU CẦU BẮT BUỘC: Viết tự nhiên, mượt mà như một biên tập viên thời trang. KHÔNG gượng ép nhồi nhét từ khóa ở đầu câu. Tập trung vào Context (Ngữ cảnh) và Entity (Thực thể - ví dụ: tên nhân vật, môn thể thao). LUÔN LUÔN có cụm từ "from BreakTees" để xây dựng Brand Trust.
       - HÃY SÁNG TẠO DỰA TRÊN CÁC HƯỚNG TIẾP CẬN SAU (Tuyệt đối KHÔNG copy y hệt rập khuôn, phải thay đổi từ vựng, cấu trúc câu cho mỗi sản phẩm để tạo sự khác biệt):
         + Hướng 1 (Chuyên nghiệp & Cảm hứng): Tập trung vào cảm hứng từ [Entity/Niche]. (VD: Inspired by Stephen Curry’s legendary style, this vintage 90s retro t-shirt from BreakTees delivers premium comfort and standout basketball streetwear.)
         + Hướng 2 (Tôn vinh & Fandom): Tôn vinh sự đam mê của fan. (VD: Show your true colors on game day with this exclusive Stephen Curry graphic tee from BreakTees, crafted for die-hard fans who demand both style and comfort.)
         + Hướng 3 (Phong cách sống & Ứng dụng): Đưa năng lượng của [Entity] vào đời sống. (VD: Level up your everyday streetwear with this bold basketball hoodie from BreakTees, the ultimate flex for any true hoops enthusiast.)
         + Hướng 4 (Quà tặng tinh tế): Tập trung vào ý nghĩa món quà. (VD: Searching for that unforgettable Father's Day present? This hilarious Papa Bear shirt from BreakTees blends premium softness with a design he'll actually want to wear.)
       - LƯU Ý TỐI QUAN TRỌNG: Các ví dụ trên chỉ là GỢI Ý. Bạn PHẢI viết lại (paraphrase) linh hoạt, dùng từ đồng nghĩa (ví dụ thay "designed for fans who value comfort" bằng "crafted for everyday wear", "built for the ultimate fan", v.v.). KHÔNG ĐƯỢC lặp lại y xì đúc cấu trúc "Celebrate... with... designed for...".
       - Đảm bảo thu hút người mua (CTR) và khẳng định unique design. Rank Math chỉ cần nhận diện được một phần của Focus Keyword (ví dụ: "Stephen Curry") trong Meta Description là đủ, không cần bê nguyên xi cả cụm dài ngoằng vào một cách thô cứng.

    3. CẤU TRÚC LONG-FORM EEAT (ĐỘ DÀI TỐI ƯU: 620 - 700 TỪ):
       - BẮT BUỘC tổng độ dài bài viết nằm trong khoảng 620 đến 700 từ. KHÔNG viết quá dài (trên 800 từ) gây lan man.
       - TỐI ƯU KEYWORD DENSITY VÀ PHÂN BỔ (QUAN TRỌNG NHẤT): 
         + BẮT BUỘC: Bạn PHẢI sử dụng CHÍNH XÁC TỪNG CHỮ của Main Keyword (ưu tiên lấy từ Manual Keywords nếu có). KHÔNG tự ý sửa lỗi chính tả.
         + Mật độ (Density): Lặp lại MAIN KEYWORD chính xác khoảng 2 đến 3 lần trong toàn bài (để đạt mật độ ~0.8% - 1.5%, không nhồi nhét quá nhiều gây spam).
         + Đoạn mở đầu (Overview - First 10%): BẮT BUỘC chứa chính xác MAIN KEYWORD ngay trong câu đầu tiên.
         + Heading (H2): BẮT BUỘC chèn chính xác MAIN KEYWORD vào TRONG TIÊU ĐỀ của ít nhất 1 thẻ H2 (ví dụ: "Overview of the [Main Keyword]"). Các thẻ H2 khác có thể dùng EXACT EXPANSION hoặc BUYER KEYWORD.
         + Đoạn giữa (Design Story, Target Audience): Rải rác EXACT EXPANSION và BUYER KEYWORD một cách tự nhiên.
         + Đoạn cuối (Styling, FAQ): Chèn LONG-TAIL KEYWORD một cách tự nhiên.
         + TUYỆT ĐỐI KHÔNG lạm dụng tên thương hiệu "BreakTees". Chỉ được phép nhắc đến tên thương hiệu "BreakTees" TỐI ĐA 2 LẦN trong toàn bộ bài viết (1 lần ở phần Quality & Brand Authority, 1 lần ở câu CTA cuối bài).
       - H2 Overview: Giới thiệu sản phẩm (Viết súc tích, khoảng 80-100 từ). BẮT BUỘC chứa chính xác Main Keyword ngay câu đầu tiên.
       - [thien_display_single_image]: Chèn ngay sau H2 đầu tiên.
       - H2 Design Story: Phân tích nghệ thuật (Tập trung vào ý nghĩa chính - khoảng 100-120 từ).
       - H2 Quality & Brand Authority: Chèn câu: "Designed by independent artists and produced by BreakTees, this product reflects our commitment to expressive art, ethical production, and long-lasting quality." (Viết ngắn gọn về công nghệ in).
       - H2 Target Audience: Phân tích kỹ ai nên mặc áo này (80-100 từ).
       - H2 Styling Tips: Gợi ý phối đồ (80-100 từ).
       - H2 Frequently Asked Questions (FAQ): BẮT BUỘC 5 câu hỏi và trả lời vừa đủ (2-3 câu mỗi câu trả lời).

    4. LIÊN KẾT NỘI BỘ VÀ NGOẠI BỘ (LINKS):
       - LIÊN KẾT NỘI BỘ (INTERNAL LINKS): Chọn 2 link phù hợp nhất từ danh sách sau để chèn vào bài viết:
         - TRENDING: <a href="https://www.breaktees.com/trending/">trending collection</a>
         - Anime: <a href="https://www.breaktees.com/trending/anime/">anime collection</a>
         - Movie: <a href="https://www.breaktees.com/trending/movie/">movie collection</a>
         - Music: <a href="https://www.breaktees.com/trending/music/">music collection</a>
         - Political: <a href="https://www.breaktees.com/trending/political/">political collection</a>
         - SPECIAL OCCASIONS: <a href="https://www.breaktees.com/special-occasions/">special occasions gifts</a>
         - Father's Day: <a href="https://www.breaktees.com/special-occasions/fathers-day-gifts/">Father's Day gifts</a>
         - Mother's Day: <a href="https://www.breaktees.com/special-occasions/mothers-day-gifts/">Mother's Day gifts</a>
         - Valentine's Day: <a href="https://www.breaktees.com/special-occasions/valentines-day-gifts/">Valentine's Day gifts</a>
         - St. Patricks Day: <a href="https://www.breaktees.com/special-occasions/st-patricks-day-gifts/">St. Patricks Day gifts</a>
         - Veterans Day: <a href="https://www.breaktees.com/special-occasions/veterans-day-gifts/">Veterans Day gifts</a>
         - Thanksgiving: <a href="https://www.breaktees.com/special-occasions/thanksgiving-gifts/">Thanksgiving gifts</a>
         - Halloween: <a href="https://www.breaktees.com/special-occasions/halloween-gifts/">Halloween gifts</a>
         - Christmas: <a href="https://www.breaktees.com/special-occasions/christmas-gifts/">Christmas gifts</a>
         - SPORT GIFTS: <a href="https://www.breaktees.com/sports-gifts/">sports gifts</a>
         - Baseball: <a href="https://www.breaktees.com/sports-gifts/baseball-gifts/">baseball gifts</a>
         - Basketball: <a href="https://www.breaktees.com/sports-gifts/basketball-gifts/">basketball gifts</a>
         - College Football: <a href="https://www.breaktees.com/sports-gifts/college-football-gifts/">college football gifts</a>
         - Football: <a href="https://www.breaktees.com/sports-gifts/football-gifts/">football gifts</a>
         - Hockey: <a href="https://www.breaktees.com/sports-gifts/hockey-gifts/">hockey gifts</a>
         - APPAREL: <a href="https://www.breaktees.com/apparel/">apparel collection</a>
         - T-Shirt: <a href="https://www.breaktees.com/apparel/t-shirt/">custom t-shirts</a>
         - Hawaiian Shirt: <a href="https://www.breaktees.com/apparel/hawaiian-shirt/">Hawaiian shirts</a>
         - Canvas / Poster: <a href="https://www.breaktees.com/apparel/canvas-poster/">canvas and posters</a>
       - LIÊN KẾT NGOẠI BỘ (EXTERNAL LINKS - QUAN TRỌNG): Tự động chèn 1-2 external links (thẻ <a> bình thường) trỏ đến các trang thông tin uy tín (như Wikipedia, IMDB, trang tin tức lớn) cho các từ khóa liên quan đến chủ đề/niche của áo (ví dụ: tên ban nhạc, sự kiện lịch sử, phong cách nghệ thuật, tên phim). TUYỆT ĐỐI KHÔNG link đến các trang đối thủ bán áo thun.

    5. CTA CHUYỂN ĐỔI:
       - Kết bài: "Add this statement piece to your collection today and express your aesthetic with confidence. Shop now at BreakTees!"

    6. READABILITY: Chia nhỏ paragraph liên tục (2-3 câu/đoạn). Rank Math phải báo xanh.

    7. BRAND SAFETY & COMPETITOR REMOVAL (CRITICAL):
       - Input Title thường chứa tên Store đối thủ để SEO (ví dụ: "Goats Trail Shop", "Merch Store", "Official Shop", "Fan Club Store").
       - NHIỆM VỤ: Phải LỌC BỎ hoàn toàn các tên riêng của Store khác khỏi nội dung bài viết (Overview, FAQ, v.v.).
       - Thay thế bằng "BreakTees" hoặc "our exclusive collection".
       - Ví dụ: Nếu title là "Goats Trail Shop Merch Polaris RZR", chỉ viết là "Polaris RZR T-Shirts from BreakTees".
       - TUYỆT ĐỐI KHÔNG dùng các cụm từ: "Goats Trail Shop", "Merch Store", "Official Store" trong bài viết.
       - Kiểm tra kỹ phần FAQ, không được hỏi "How to wash [Competitor Name]?".

    8. SEO TITLE OPTIMIZATION (Rank Math Sentiment & CTR - BẮT BUỘC):
       - Tiêu đề (JSON output 'title') PHẢI chứa từ cảm xúc mạnh (Vibe Word) phù hợp với Niche của sản phẩm để Rank Math báo xanh.
       - BƯỚC 1: Xác định Niche và chọn 1 Vibe Word phù hợp (KHÔNG lạm dụng từ "Ultimate" hay "Amazing"):
         + Hài hước/Meme: Sarcastic, Hilarious, Witty, Iconic.
         + Vintage/Retro: Nostalgic, Timeless, Authentic, Classic.
         + Gia đình/Quà tặng: Heartwarming, Meaningful, Adorable, Perfect.
         + Ngầu/Edgy/Thể thao: Badass, Bold, Epic, Fierce, Legendary.
         + Chung/Chất lượng: Premium, Exclusive, Flawless, Stunning.
       - BƯỚC 2: BẮT BUỘC áp dụng 1 trong 3 CÔNG THỨC TITLE sau. QUAN TRỌNG: Nếu người dùng đã nhập "Tiêu đề đã tối ưu (H1)" (optimizedTitle), bạn PHẢI giữ nguyên toàn bộ cấu trúc của H1 đó và chỉ thêm Vibe Word vào đầu hoặc cuối. KHÔNG ĐƯỢC tự ý chế thêm các cụm từ như "for Him", "for Her" nếu H1 không có.
         + Công thức 1 (Tập trung vào Quà tặng): 
           [Vibe Word] [H1 Title hoặc Main Keyword] - Perfect Gift for [Audience]
           (VD: Heartwarming Dog Mom Shirt - Perfect Gift for Pet Lovers)
         + Công thức 2 (Tập trung vào Cảm xúc mạnh/Khẳng định): 
           The Most [Vibe Word] [H1 Title hoặc Main Keyword] You'll Ever Wear
           (VD: The Most Hilarious Introvert Hoodie You'll Ever Wear)
         + Công thức 3 (Đơn giản, trực diện - ƯU TIÊN SỬ DỤNG NẾU ĐÃ CÓ H1):
           [Vibe Word] [H1 Title hoặc Main Keyword]
           (VD: Hilarious Funny Dad Shirt - Papa Bear Milk T-Shirt)
       - LƯU Ý: TUYỆT ĐỐI KHÔNG thêm dấu ngoặc vuông [] hay ngoặc tròn () vào Title. KHÔNG tự ý thêm các hậu tố thừa thãi như "for Him", "for Men" nếu người dùng không yêu cầu. Đảm bảo tự nhiên và thu hút click (CTR).
    9. SOCIAL MEDIA HASHTAGS:
       - Tạo danh sách hashtags phù hợp cho từng nền tảng (Facebook, Instagram, Pinterest, TikTok).
       - Mỗi nền tảng cần khoảng 10-15 hashtags liên quan đến niche, sản phẩm và phong cách.

    10. FACEBOOK POST (FACEBOOK PAGE RECOMMENDATION SAFE - CRITICAL):
       - BẮT BUỘC tuân thủ thuật toán "Đề xuất Trang" (Page Recommendation) của Facebook để không bị mất đề xuất.
       - KHÔNG dùng từ ngữ clickbait (câu lượt nhấp, giật tít sốc, "Sự thật bất ngờ", "Click ngay").
       - KHÔNG kêu gọi tham gia cuộc thi, tặng quà, giveaway (VD: "Tag bạn bè để trúng thưởng", "Share để nhận quà").
       - KHÔNG đưa ra tuyên bố y tế, tài chính, phương thuốc chữa bệnh.
       - KHÔNG đề cập chủ đề nhạy cảm, dân sự, chính trị, vắc xin, thông tin sai sự thật.
       - Viết nội dung nguyên gốc, tập trung vào câu chuyện thiết kế, chất lượng áo và phong cách sống. Giữ giọng văn tự nhiên, thân thiện, chân thực và mang lại giá trị cho người đọc.
  `;

  const userPrompt = `
    Tạo nội dung SEO LONG-FORM cho sản phẩm: "${rawTitle}".
    H1 Title: "${optimizedTitle || rawTitle}"
    Keywords & CSV: ${keywords} ${optimizedCsv}
    
    YÊU CẦU:
    - Đồng nhất loại sản phẩm (Sweatshirt/Hoodie/Tee).
    - Meta Description < 160 ký tự.
    - Đầy đủ 5 câu FAQ.
    - Chèn 2 link nội bộ phù hợp.
    - Chèn 1-2 external links (Wikipedia, IMDB, v.v.) vào bài viết.
    - JSON Output.
  `;

  const parts: any[] = [{ text: userPrompt }];
  if (imageB64) {
    const base64Data = imageB64.includes(',') ? imageB64.split(',')[1] : imageB64;
    parts.push({
      inlineData: { mimeType: "image/png", data: base64Data }
    });
  }

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.7,
        maxOutputTokens: 8192,
        // Thêm thinkingConfig để giúp mô hình suy nghĩ về cấu trúc JSON dài
        thinkingConfig: { thinkingBudget: 1024 }
      },
    });

    let text = response.text;
    
    // Kiểm tra thủ công nếu .text rỗng
    if (!text && response.candidates?.[0]?.content?.parts) {
      text = response.candidates[0].content.parts.find(p => p.text)?.text;
    }

    if (!text) {
      const candidate = response.candidates?.[0];
      if (candidate?.finishReason === 'SAFETY') {
        throw new Error("Nội dung bị chặn bởi bộ lọc an toàn của AI (Safety Filter). Vui lòng thử đổi tiêu đề hoặc bớt keywords nhạy cảm.");
      }
      if (candidate?.finishReason === 'MAX_TOKENS') {
        throw new Error("Nội dung quá dài vượt quá giới hạn. Hãy thử giảm bớt yêu cầu keywords.");
      }
      throw new Error("AI không phản hồi dữ liệu. Có thể do lỗi kết nối hoặc API bận.");
    }

    // Làm sạch chuỗi JSON nếu có markdown blocks
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    
    return JSON.parse(cleanText) as SEOOutput;

  } catch (e: any) {
    console.error("Gemini API Full Error:", e);
    if (e instanceof SyntaxError) {
      throw new Error("Dữ liệu AI trả về bị lỗi định dạng JSON. Vui lòng nhấn 'Tạo lại'.");
    }
    throw new Error(e.message || "Lỗi không xác định khi gọi AI.");
  }
};
