import * as vscode from 'vscode';
import { RGBA } from '@xtia/rgba';

export function activate(context: vscode.ExtensionContext) {
    const provider = vscode.languages.registerColorProvider(
        ['typescript', 'javascript', 'typescriptreact', 'javascriptreact'],
        {
            provideDocumentColors(document: vscode.TextDocument): vscode.ColorInformation[] {
                const colors: vscode.ColorInformation[] = [];
                const text = document.getText();
                
                // match C.xabc123 (1, 2, 3, 6, or 8 hex digits)
                const regex = /\bC\.x([0-9a-fA-F]{1,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
                let match;
                
                while ((match = regex.exec(text))) {
                    const fullMatch = match[0]; // "C.xabc123"
                    const hex = match[1]; // "abc123"
                    
                    try {
                        const {red, green, blue, alpha} = RGBA.parse("#" + hex).asFloats;                        
                        const color = new vscode.Color(
                            red, green, blue, alpha
                        );
                        
                        const startPos = document.positionAt(match.index);
                        const endPos = document.positionAt(match.index + fullMatch.length);
                        const range = new vscode.Range(startPos, endPos);
                        
                        colors.push(new vscode.ColorInformation(range, color));
                    } catch (error) {}
                }
                
                return colors;
            },
            
            provideColorPresentations(
                color                
            ): vscode.ColorPresentation[] {
                const rgba = new RGBA(color.red * 255, color.green * 255, color.blue * 255, color.alpha * 255);
                return [
                    new vscode.ColorPresentation(rgba.hexCode.replace("#", "C.x")),
                ]
            }
        }
    );
    
    context.subscriptions.push(provider);
}