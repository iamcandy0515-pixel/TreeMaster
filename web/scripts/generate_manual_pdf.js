
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Output file
const OUTPUT_PATH = path.join(__dirname, '../../TreeMaster_Operation_Manual.pdf');
const FONT_PATH = path.join(__dirname, 'NanumGothic.ttf'); // Downloaded in previous step

function generateManual() {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(OUTPUT_PATH);
    doc.pipe(stream);

    // Register Korean Font
    doc.registerFont('Nanum', FONT_PATH);
    doc.font('Nanum');

    // --- Title Page ---
    doc.fontSize(26).text('Tree Master 시스템 운영 매뉴얼', { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(`문서 생성일: ${new Date().toLocaleDateString()}`, { align: 'center' });
    doc.moveDown(4);
    
    doc.fontSize(12).text('본 매뉴얼은 Tree Master 시스템의 사용자 화면과 관리자 화면의 기능 및 운영 방법을 설명합니다.', { align: 'center' });
    
    doc.addPage();

    // --- Section 1: User Screen ---
    doc.fontSize(20).text('1. 사용자 화면 (User Interface)', { underline: true });
    doc.moveDown();
    doc.fontSize(12).text('일반 학습자가 모바일/태블릿을 통해 접근하는 화면입니다.');
    doc.moveDown(2);

    const userFeatures = [
        { title: '메인 홈 (Home)', content: '앱 접속 시 첫 화면. 추천 학습 콘텐츠와 나의 진행률을 확인할 수 있습니다.' },
        { title: '수목 도감 (Tree Detail)', content: '각 나무의 상세 정보(잎, 수피, 꽃 등)와 고해상도 이미지를 제공합니다. 계절별 특징도 확인할 수 있습니다.' },
        { title: '스캔 모드 (Scan)', content: 'QR 코드를 스캔하거나 나무 사진을 찍어 AI로 어떤 나무인지 즉시 판별합니다.' },
        { title: '퀴즈 & 학습 (Quiz)', content: '학습한 내용을 바탕으로 객관식/OX 퀴즈를 풀며 포인트를 획득합니다.' },
        { title: '나의 컬렉션 (My Collection)', content: '내가 발견하고 학습한 나무들을 모아보고, 다른 나무와 비교해볼 수 있습니다.' },
    ];

    printSection(doc, userFeatures);

    doc.addPage();

    // --- Section 2: Admin Screen ---
    doc.fontSize(20).text('2. 관리자 화면 (Admin Console)', { underline: true });
    doc.moveDown();
    doc.fontSize(12).text('시스템 관리자가 PC 웹브라우저로 접속하여 데이터를 관리하는 보안 영역입니다.');
    doc.moveDown(2);

    const adminFeatures = [
        { title: '대시보드 (Dashboard)', content: '전체 수목 데이터 현황, 오늘의 사용자 통계, 시스템 상태를 한눈에 모니터링합니다.' },
        { title: '수목 관리 (Tree Management)', content: '새로운 나무 데이터를 등록, 수정, 삭제합니다. 임시저장 기능을 지원하며 이미지를 업로드합니다.' },
        { title: '이미지 수집 센터 (Sourcing)', content: '외부 사이트(Unsplash, 공공데이터 등)에서 자동으로 나무 이미지를 검색하고 수집하는 도구입니다.' },
        { title: '혼동 수목 관리 (Confusion Guide)', content: '생김새가 비슷한 나무들(예: 소나무 vs 곰솔)을 묶어 비교 가이드를 작성합니다.' },
        { title: '사용자 관리 (Users)', content: '가입한 사용자 목록을 조회하고, 학습 진도율을 확인하거나 불량 사용자를 차단합니다.' },
        { title: '시스템 설정 (Settings)', content: '앱 입장 코드를 변경하거나 전체 공지사항을 등록하는 등의 환경 설정을 수행합니다.' },
    ];

    printSection(doc, adminFeatures);
    
    // --- Footer ---
    doc.moveDown(4);
    doc.fontSize(10).text('© 2026 Tree Master Project. All rights reserved.', { align: 'center', color: 'grey' });

    doc.end();
    
    stream.on('finish', () => {
        console.log(`✅ PDF Generated successfully: ${OUTPUT_PATH}`);
    });
}

function printSection(doc, items) {
    items.forEach((item, index) => {
        doc.fontSize(14).fillColor('#2d6a4f').text(`${index + 1}. ${item.title}`);
        doc.fontSize(11).fillColor('black').text(item.content, { indent: 20 });
        doc.moveDown(1.5);
    });
}

generateManual();
