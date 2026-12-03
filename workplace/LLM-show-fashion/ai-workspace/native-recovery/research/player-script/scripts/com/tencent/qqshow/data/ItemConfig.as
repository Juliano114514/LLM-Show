package com.tencent.qqshow.data
{
   public class ItemConfig
   {
      
      private var _urlHandler:Function;
      
      private var _item_url:String = null;
      
      private var _udv_url:String = null;
      
      public function ItemConfig(param1:Function, param2:String = null, param3:String = null)
      {
         super();
         this._urlHandler = param1;
      }
      
      public function get urlHandler() : Function
      {
         return this._urlHandler;
      }
      
      public function get item_url() : String
      {
         return this._item_url;
      }
      
      public function get udv_url() : String
      {
         return this._udv_url;
      }
   }
}

