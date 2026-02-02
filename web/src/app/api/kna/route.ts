import { NextRequest, NextResponse } from 'next/server';
import { parseStringPromise } from 'xml2js'; // We'll need to install xml2js as KNA API returns XML usually

// Mock implementation of Forest Service API Client
// In production, this would make real HTTP requests to the OPEN API
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { apiKey, operation } = body;

    if (!apiKey) {
      return NextResponse.json({ success: false, message: 'API Key is required' }, { status: 400 });
    }

    // --- MOCK RESPONSE FOR DEMO ---
    // Since we don't have a real active KNA API key, we simulate a successful responses
    // depending on the operation requested.
    
    if (operation === 'test_connection') {
        // Simulate a ping check
        return NextResponse.json({
            success: true,
            message: '연동 성공',
            lastSync: new Date().toISOString()
        });
    }

    if (operation === 'search_tree') {
        // Simulate searching for a tree
        const { query } = body;
        return NextResponse.json({
            success: true,
            data: [
                {
                    knaId: '12345',
                    name: '소나무',
                    scientificName: 'Pinus densiflora',
                    distribution: '한국(전역), 일본, 중국, 러시아',
                    imgUrl: 'http://www.nature.go.kr/fileUpload/plants/bal/Pinaceae/Pinus/10561/10561_20040409162451_1.JPG'
                }
            ]
        });
    }

    return NextResponse.json({ success: false, message: 'Invalid operation' }, { status: 400 });

  } catch (error) {
    console.error('KNA API Error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
