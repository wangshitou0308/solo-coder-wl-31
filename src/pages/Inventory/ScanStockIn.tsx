import { useState, useEffect } from 'react';
import {
  ScanLine,
  Search,
  CheckCircle2,
  XCircle,
  PackagePlus,
  ArrowRight,
  BookOpen,
  Loader2,
} from 'lucide-react';
import { useStore } from '@/store';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function ScanStockIn() {
  const navigate = useNavigate();
  const { books, categories, suppliers, addStockMovement, updateBook, admin } = useStore();

  const [isbn, setIsbn] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<'success' | 'error' | null>(null);
  const [foundBook, setFoundBook] = useState<typeof books[0] | null>(null);

  const [supplierId, setSupplierId] = useState('');
  const [discount, setDiscount] = useState(100);
  const [purchasePrice, setPurchasePrice] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [shelfLocation, setShelfLocation] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const startScan = () => {
    setIsScanning(true);
    setScanResult(null);
    setFoundBook(null);

    setTimeout(() => {
      const mockIsbns = ['9787020002207', '9787544270878', '9787508660752'];
      const randomIsbn = mockIsbns[Math.floor(Math.random() * mockIsbns.length)];
      setIsbn(randomIsbn);
      lookupBook(randomIsbn);
      setIsScanning(false);
    }, 2000);
  };

  const lookupBook = (isbnCode: string) => {
    const book = books.find((b) => b.isbn === isbnCode.trim());
    if (book) {
      setFoundBook(book);
      setScanResult('success');
      setPurchasePrice(book.costPrice.toString());
      setSupplierId(book.supplierId);
    } else {
      setFoundBook(null);
      setScanResult('error');
    }
  };

  const handleIsbnChange = (value: string) => {
    setIsbn(value);
    if (value.length >= 10) {
      lookupBook(value);
    } else {
      setFoundBook(null);
      setScanResult(null);
    }
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || '-';
  };

  const handleSubmit = () => {
    if (!foundBook || !supplierId || !purchasePrice || quantity <= 0) return;

    setSubmitting(true);

    setTimeout(() => {
      addStockMovement({
        bookId: foundBook.id,
        type: 'in',
        quantity: quantity,
        reason: `采购入库 - 供应商: ${suppliers.find(s => s.id === supplierId)?.name || ''}`,
        operatorId: admin?.id || '1',
        operatorName: admin?.name || '系统管理员',
      });

      const newStock = foundBook.stock + quantity;
      const expectedMinStock = Math.ceil(newStock * 0.2);
      updateBook(foundBook.id, {
        costPrice: parseFloat(purchasePrice),
        minStock: Math.max(foundBook.minStock || 5, expectedMinStock),
      });

      setSubmitting(false);
      navigate('/inventory/movements');
    }, 800);
  };

  useEffect(() => {
    if (foundBook) {
      const catPrefix = getCategoryName(foundBook.categoryId).charAt(0);
      const randomAisle = String(Math.floor(Math.random() * 5) + 1).padStart(2, '0');
      const randomShelf = String(Math.floor(Math.random() * 10) + 1).padStart(2, '0');
      setShelfLocation(`${catPrefix}-${randomAisle}-${randomShelf}`);
    }
  }, [foundBook]);

  const calculatedPrice = foundBook
    ? (foundBook.price * (discount / 100)).toFixed(2)
    : '0.00';

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-ink-primary">
          扫码入库
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          扫描图书ISBN条码或手动输入，快速完成入库操作
        </p>
      </div>

      <div className="card p-8">
        <div className="text-center mb-8">
          <div
            className={cn(
              'relative w-80 h-48 mx-auto rounded-xl border-2 border-dashed flex items-center justify-center overflow-hidden transition-all duration-300',
              isScanning
                ? 'border-primary bg-primary/5'
                : scanResult === 'success'
                ? 'border-success bg-success/5'
                : scanResult === 'error'
                ? 'border-danger bg-danger/5'
                : 'border-border bg-bg-warm/30'
            )}
          >
            {isScanning && (
              <>
                <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent animate-scan-line opacity-70" />
                <ScanLine className="w-16 h-16 text-primary animate-pulse-slow" />
              </>
            )}
            {!isScanning && scanResult === 'success' && (
              <div className="flex flex-col items-center gap-2">
                <CheckCircle2 className="w-16 h-16 text-success" />
                <span className="text-success font-medium">识别成功</span>
              </div>
            )}
            {!isScanning && scanResult === 'error' && (
              <div className="flex flex-col items-center gap-2">
                <XCircle className="w-16 h-16 text-danger" />
                <span className="text-danger font-medium">未找到该图书</span>
              </div>
            )}
            {!isScanning && !scanResult && (
              <div className="flex flex-col items-center gap-2">
                <ScanLine className="w-16 h-16 text-ink-muted" />
                <span className="text-ink-muted">点击下方按钮开始扫码</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-3 mt-6">
            <button
              className={cn(
                'btn-primary w-48',
                isScanning && 'opacity-70 cursor-not-allowed'
              )}
              onClick={startScan}
              disabled={isScanning}
            >
              {isScanning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  扫描中...
                </>
              ) : (
                <>
                  <ScanLine className="w-4 h-4" />
                  模拟扫码
                </>
              )}
            </button>
          </div>
        </div>

        <div className="max-w-md mx-auto">
          <label className="label">ISBN 编码</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
            <input
              type="text"
              className="input pl-10 font-mono"
              placeholder="手动输入ISBN编码..."
              value={isbn}
              onChange={(e) => handleIsbnChange(e.target.value)}
            />
          </div>
        </div>
      </div>

      {foundBook && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up">
          <div className="card p-6">
            <h3 className="text-lg font-serif font-semibold text-ink-primary mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              图书信息
            </h3>
            <div className="flex gap-5">
              <div className="w-32 h-44 rounded-lg bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center shadow-paper flex-shrink-0">
                <BookOpen className="w-12 h-12 text-primary" />
              </div>
              <div className="flex-1 space-y-3">
                <div>
                  <p className="text-xs text-ink-muted">书名</p>
                  <p className="font-medium text-ink-primary">{foundBook.title}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">作者</p>
                  <p className="text-ink-secondary">{foundBook.author}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">出版社</p>
                  <p className="text-ink-secondary">{foundBook.publisher}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-ink-muted">分类</p>
                    <p className="text-ink-secondary">
                      {getCategoryName(foundBook.categoryId)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">当前库存</p>
                    <p
                      className={cn(
                        'font-semibold',
                        foundBook.stock === 0
                          ? 'text-danger'
                          : foundBook.stock <= (foundBook.minStock || 5)
                          ? 'text-warning'
                          : 'text-success'
                      )}
                    >
                      {foundBook.stock} 册
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">售价</p>
                  <p className="text-lg font-semibold text-primary">
                    ¥{foundBook.price.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-serif font-semibold text-ink-primary mb-4 flex items-center gap-2">
              <PackagePlus className="w-5 h-5 text-primary" />
              入库信息
            </h3>
            <div className="space-y-4">
              <div>
                <label className="label">供应商</label>
                <select
                  className="input"
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                >
                  <option value="">请选择供应商</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} - {s.contact}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">采购折扣 (%)</label>
                  <input
                    type="number"
                    className="input"
                    min="0"
                    max="100"
                    value={discount}
                    onChange={(e) => setDiscount(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className="label">采购价 (元)</label>
                  <input
                    type="number"
                    className="input"
                    min="0"
                    step="0.01"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    placeholder={foundBook.costPrice.toString()}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">入库数量</label>
                  <input
                    type="number"
                    className="input"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  />
                </div>
                <div>
                  <label className="label">架位号</label>
                  <input
                    type="text"
                    className="input font-mono"
                    value={shelfLocation}
                    onChange={(e) => setShelfLocation(e.target.value)}
                    placeholder="如：文-01-03"
                  />
                </div>
              </div>

              <div className="p-4 rounded-lg bg-bg-warm/50 border border-border">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ink-secondary">预计折后价</span>
                  <span className="font-semibold text-primary">¥{calculatedPrice}</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-ink-secondary">入库后库存</span>
                  <span className="font-semibold text-success">
                    {foundBook.stock + quantity} 册
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-ink-secondary">采购总金额</span>
                  <span className="font-semibold text-ink-primary">
                    ¥{(parseFloat(purchasePrice || '0') * quantity).toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                className={cn(
                  'btn-primary w-full py-3',
                  (!supplierId || !purchasePrice || quantity <= 0 || submitting) &&
                    'opacity-50 cursor-not-allowed'
                )}
                onClick={handleSubmit}
                disabled={!supplierId || !purchasePrice || quantity <= 0 || submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    入库中...
                  </>
                ) : (
                  <>
                    <PackagePlus className="w-4 h-4" />
                    确认入库
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
