package com.tencent.qqshow.data
{
   import com.tencent.qqshow.core.GroupView;
   import com.tencent.qqshow.core.View;
   
   public class GroupString implements IModel
   {
      
      public static var SEPARATOR_CHAR:String = "|";
      
      private var itemString:ItemString;
      
      public function GroupString()
      {
         super();
      }
      
      public function initialize(param1:*) : void
      {
         this.itemString = new ItemString();
         if(param1 != null)
         {
            this.itemString.initialize(param1);
         }
      }
      
      public function serialize(param1:View) : *
      {
         var _loc2_:GroupView = param1 as GroupView;
         var _loc3_:Array = new Array();
         var _loc4_:uint = 0;
         while(_loc4_ < _loc2_.numChildren)
         {
            param1 = _loc2_.getChildAt(_loc4_) as View;
            _loc3_.push(this.itemString.serialize(param1));
            _loc4_++;
         }
         if(_loc2_.rawHidden.length > 0)
         {
            _loc3_.push(_loc2_.rawHidden);
         }
         return _loc3_.join(SEPARATOR_CHAR);
      }
      
      public function serializeWithoutHidden(param1:View) : *
      {
         var _loc2_:GroupView = param1 as GroupView;
         var _loc3_:Array = new Array();
         var _loc4_:uint = 0;
         while(_loc4_ < _loc2_.numChildren)
         {
            param1 = _loc2_.getChildAt(_loc4_) as View;
            if(param1 != null)
            {
               _loc3_.push(this.itemString.serialize(param1));
            }
            _loc4_++;
         }
         return _loc3_.join(SEPARATOR_CHAR);
      }
      
      public function deserialize(param1:*, param2:Class = null, param3:Function = null) : View
      {
         var _loc4_:View = null;
         var _loc5_:String = unescape(param1.replace(/&#x([^;]{2,2});/g,"%$1"));
         var _loc6_:GroupView = param2 == null ? new GroupView() : new param2();
         var _loc7_:Array = _loc5_.split(SEPARATOR_CHAR);
         var _loc8_:Array = new Array();
         _loc6_.raw = _loc5_;
         _loc7_.sort(this.sortOnHandler);
         var _loc9_:uint = 0;
         while(_loc9_ < _loc7_.length)
         {
            if(_loc7_[_loc9_].length >= 5)
            {
               if(param3 == null || Boolean(param3(_loc7_[_loc9_])))
               {
                  _loc4_ = this.itemString.deserialize(_loc7_[_loc9_]);
                  _loc6_.addView(_loc4_);
               }
               else
               {
                  _loc8_.push(_loc7_[_loc9_]);
               }
            }
            _loc9_++;
         }
         _loc6_.rawHidden = _loc8_.join(SEPARATOR_CHAR);
         return _loc6_;
      }
      
      private function sortOnHandler(param1:String, param2:String) : Number
      {
         var _loc3_:Number = parseInt(param1.split("_")[9],10);
         var _loc4_:Number = parseInt(param2.split("_")[9],10);
         if(_loc3_ > _loc4_)
         {
            return 1;
         }
         if(_loc3_ < _loc4_)
         {
            return -1;
         }
         return 0;
      }
   }
}

