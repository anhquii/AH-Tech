using System;
using System.Data;
using AHTech.Application;
using AHTech.Infrastructure.Data;

namespace AHTech.Infrastructure
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly AHTechDataContext _db;
        public UnitOfWork(AHTechDataContext db) { _db = db; }

        public void RunExclusive(Action work)
        {
            _db.Connection.Open();
            try
            {
                using (var transaction = _db.Connection.BeginTransaction(IsolationLevel.ReadCommitted))
                {
                    _db.Transaction = transaction;

                    // Khóa chung "kho hàng": ai tới trước làm trước, người sau đợi tối đa 10 giây.
                    // Khóa tự nhả khi giao dịch kết thúc.
                    _db.ExecuteCommand(
                        "DECLARE @r INT; EXEC @r = sp_getapplock 'AHTech_Kho', 'Exclusive', 'Transaction', 10000; " +
                        "IF @r < 0 THROW 50001, N'Hệ thống đang bận', 1;");

                    work();
                    transaction.Commit();
                    // Có lỗi trong work() thì không tới Commit, giao dịch tự quay lại như cũ.
                }
            }
            finally
            {
                _db.Transaction = null;
                _db.Connection.Close();
            }
        }
    }
}
